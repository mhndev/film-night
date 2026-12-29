package io.github.mhndev.filmnight;

import android.webkit.CookieManager;
import java.io.*;
import java.net.URL;
import java.nio.file.Files;
import java.util.*;
import java.util.concurrent.Semaphore;
import java.util.regex.Pattern;
import javax.net.ssl.HttpsURLConnection;

/** Site posters need the signed-in session, which the WebView leaves out of image requests. */
final class Posters {
    private static final Pattern PATH=Pattern.compile("/img/[0-9]{2,4}-[0-9]{2,4}/[a-f0-9]{32}\\.jpg(\\.webp)?");
    private static final long LIMIT=80L*1024*1024,LIFETIME=30L*86400000;
    private static final Semaphore downloads=new Semaphore(4,true);
    private static volatile long pausedUntil;
    private static int writes;

    static boolean owns(String url) {
        return url.startsWith(Site.ORIGIN+"/") && PATH.matcher(url.substring(Site.ORIGIN.length())).matches();
    }

    /** Does no work until the WebView reads it, so one slow poster cannot hold up the others. */
    static InputStream open(File folder,String url) {
        return new InputStream() {
            private InputStream data;
            private boolean closed;
            private InputStream data() throws IOException {
                if(closed)throw new IOException();
                if(data==null)data=new ByteArrayInputStream(load(folder,url));
                return data;
            }
            @Override public int read() throws IOException { return data().read(); }
            @Override public int read(byte[] to,int from,int count) throws IOException { return data().read(to,from,count); }
            @Override public int available() throws IOException { return data==null?0:data.available(); }
            @Override public void close() { closed=true; }
        };
    }

    private static byte[] load(File folder,String url) throws IOException {
        File file=new File(folder,url.substring(Site.ORIGIN.length()+5).replace('/','_'));
        byte[] saved=saved(file);
        if(saved!=null)return saved;
        try { downloads.acquire(); } catch(InterruptedException stop) { throw new InterruptedIOException(); }
        try {
            if(System.currentTimeMillis()<pausedUntil)throw new IOException();
            byte[] picture=download(url);
            save(folder,file,picture);
            return picture;
        } finally { downloads.release(); }
    }

    private static byte[] saved(File file) {
        long now=System.currentTimeMillis();
        if(!file.isFile() || now-file.lastModified()>LIFETIME)return null;
        try {
            byte[] bytes=Files.readAllBytes(file.toPath());
            return picture(bytes)?bytes:null;
        } catch(IOException missing) { return null; }
    }

    private static byte[] download(String url) throws IOException {
        HttpsURLConnection http=(HttpsURLConnection)new URL(url).openConnection();
        boolean complete=false;
        try {
            http.setInstanceFollowRedirects(false);
            http.setConnectTimeout(7000);
            http.setReadTimeout(12000);
            String cookie=CookieManager.getInstance().getCookie(url);
            if(cookie!=null)http.setRequestProperty("Cookie",cookie);
            int status=http.getResponseCode();
            if(status==429)pausedUntil=System.currentTimeMillis()+65000;
            if(status!=200)throw new IOException();
            byte[] bytes;
            try(InputStream input=http.getInputStream()) { bytes=Site.read(input,3000000); }
            complete=true;
            // A missing or signed-out poster arrives as status 200 with a few bytes of text.
            if(!picture(bytes))throw new IOException();
            return bytes;
        } finally { if(!complete)http.disconnect(); }
    }

    private static boolean picture(byte[] b) {
        return b.length>100 && ((b[0]&255)==0xff && (b[1]&255)==0xd8
            || b[0]=='R' && b[1]=='I' && b[2]=='F' && b[3]=='F' && b[8]=='W' && b[9]=='E'
            || (b[0]&255)==0x89 && b[1]=='P' && b[2]=='N' && b[3]=='G');
    }

    private static synchronized void save(File folder,File file,byte[] bytes) {
        File part=null;
        try {
            if(!folder.isDirectory() && !folder.mkdirs())return;
            part=File.createTempFile("new",".part",folder);
            Files.write(part.toPath(),bytes);
            if(part.renameTo(file))part=null;
            if(writes++%50==0)trim(folder);
        } catch(IOException full) { /* The poster still shows. It is only not kept. */ }
        finally { if(part!=null)part.delete(); }
    }

    private static void trim(File folder) {
        File[] files=folder.listFiles();
        if(files==null)return;
        Map<File,Long> age=new HashMap<>();
        for(File f:files)age.put(f,f.lastModified());
        Arrays.sort(files,(a,b)->Long.compare(age.get(b),age.get(a)));
        long total=0;
        for(File f:files)if((total+=f.length())>LIMIT)f.delete();
    }
}
