package io.github.mhndev.filmnight;

import android.content.res.AssetManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.webkit.CookieManager;
import java.io.*;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.*;
import java.util.concurrent.Semaphore;
import java.util.regex.Pattern;
import javax.net.ssl.HttpsURLConnection;

/** Site posters need the signed-in session, which the WebView leaves out of image requests. */
final class Posters {
    private static final Pattern PATH=Pattern.compile("/img/[0-9]{2,4}-[0-9]{2,4}/[a-f0-9]{32}\\.jpg(\\.webp)?");
    private static final long LIMIT=80L*1024*1024,LIFETIME=30L*86400000;
    private static final Semaphore downloads=new Semaphore(4,true),resizes=new Semaphore(2,true);
    private static final Pattern PACKED=Pattern.compile("art/[a-zA-Z0-9_-]+\\.webp");
    private static final Set<String> HOSTS=new HashSet<>(Arrays.asList(
        "images.metahub.space","static.tvmaze.com","image.tmdb.org"));
    private static volatile long pausedUntil;
    private static int writes;

    static boolean owns(String url) {
        return url.startsWith(Site.ORIGIN+"/") && PATH.matcher(url.substring(Site.ORIGIN.length())).matches();
    }

    /** Does no work until the WebView reads it, so one slow poster cannot hold up the others. */
    static InputStream open(File folder,String url) { return later(() -> load(folder,url)); }

    /**
     * A 3840 px backdrop takes a projector half a second to decode, and the page stands still meanwhile.
     * Resize it here once, away from the page. The path is /shrink/WIDTH/ENCODED-URL.
     */
    static InputStream shrink(File folder,AssetManager assets,String path) {
        return later(() -> {
            String[] parts=path.split("/");
            if(parts.length!=4 || !parts[2].equals("400") && !parts[2].equals("1280"))throw new IOException();
            return shrink(folder,assets,Integer.parseInt(parts[2]),Uri.decode(parts[3]));
        });
    }

    private interface Source { byte[] get() throws IOException; }

    private static InputStream later(Source source) {
        return new InputStream() {
            private InputStream data;
            private boolean closed;
            private InputStream data() throws IOException {
                if(closed)throw new IOException();
                if(data==null)data=new ByteArrayInputStream(source.get());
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

    private static byte[] shrink(File folder,AssetManager assets,int width,String url) throws IOException {
        File file=new File(folder,"w"+width+"_"+digest(url)+".jpg");
        byte[] small=saved(file);
        if(small!=null)return small;
        byte[] full;
        if(PACKED.matcher(url).matches()) {
            try(InputStream input=assets.open(url)) { full=Site.read(input,3000000); }
        } else if(owns(url)) full=load(folder,url);
        else full=artwork(url);
        try { resizes.acquire(); } catch(InterruptedException stop) { throw new InterruptedIOException(); }
        try { small=resize(full,width); } finally { resizes.release(); }
        save(folder,file,small);
        return small;
    }

    private static byte[] artwork(String url) throws IOException {
        URL address=new URL(url);
        if(!"https".equals(address.getProtocol()) || !HOSTS.contains(address.getHost())
            || address.getPort()!=-1 || address.getUserInfo()!=null)throw new IOException();
        HttpsURLConnection http=(HttpsURLConnection)address.openConnection();
        boolean complete=false;
        try {
            http.setInstanceFollowRedirects(false);
            http.setConnectTimeout(7000);
            http.setReadTimeout(12000);
            if(http.getResponseCode()!=200)throw new IOException();
            byte[] bytes;
            try(InputStream input=http.getInputStream()) { bytes=Site.read(input,12000000); }
            complete=true;
            if(!picture(bytes))throw new IOException();
            return bytes;
        } finally { if(!complete)http.disconnect(); }
    }

    private static byte[] resize(byte[] full,int width) throws IOException {
        BitmapFactory.Options options=new BitmapFactory.Options();
        options.inJustDecodeBounds=true;
        BitmapFactory.decodeByteArray(full,0,full.length,options);
        int w=options.outWidth,h=options.outHeight;
        if(w<1 || h<1)throw new IOException();
        options.inJustDecodeBounds=false;
        options.inSampleSize=1;
        while(w/(options.inSampleSize*2)>=width)options.inSampleSize*=2;
        Bitmap image=BitmapFactory.decodeByteArray(full,0,full.length,options);
        if(image==null)throw new IOException();
        if(image.getWidth()>width) {
            Bitmap scaled=Bitmap.createScaledBitmap(image,width,Math.max(1,Math.round((float)h*width/w)),true);
            image.recycle();
            image=scaled;
        }
        ByteArrayOutputStream output=new ByteArrayOutputStream();
        image.compress(Bitmap.CompressFormat.JPEG,88,output);
        image.recycle();
        return output.toByteArray();
    }

    private static String digest(String text) throws IOException {
        try {
            StringBuilder hex=new StringBuilder();
            for(byte b:MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8)))
                hex.append(String.format(Locale.ROOT,"%02x",b));
            return hex.toString();
        } catch(GeneralSecurityException missing) { throw new IOException(); }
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
