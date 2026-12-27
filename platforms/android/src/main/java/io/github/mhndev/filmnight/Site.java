package io.github.mhndev.filmnight;

import android.webkit.CookieManager;
import java.io.*;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.*;
import javax.net.ssl.HttpsURLConnection;

final class Site {
    static final String ORIGIN="https://lisa.andrei-tarkovsky.net";

    static byte[] read(InputStream input,int limit) throws IOException {
        ByteArrayOutputStream out=new ByteArrayOutputStream();
        byte[] chunk=new byte[16384];
        for(int n;(n=input.read(chunk))!=-1;) {
            if (out.size()+n>limit) throw new IOException();
            out.write(chunk,0,n);
        }
        return out.toByteArray();
    }

    static String load(String path,String form) throws IOException {
        if (!path.startsWith("/") || path.startsWith("//") || path.indexOf('\\')>=0 ||
            (form!=null && (!path.equals("/user/login/") || form.length()>8192))) throw new IOException();
        CookieManager cookies=CookieManager.getInstance();
        URL url=new URL(ORIGIN+path);
        for(int step=0;step<5;step++){
            if(!url.toString().startsWith(ORIGIN+"/") || url.getUserInfo()!=null)throw new IOException();
            HttpsURLConnection http=(HttpsURLConnection)url.openConnection();
            try {
                http.setInstanceFollowRedirects(false);
                http.setUseCaches(false);
                http.setConnectTimeout(7000);
                http.setReadTimeout(12000);
                String cookie=cookies.getCookie(url.toString());
                if(cookie!=null)http.setRequestProperty("Cookie",cookie);
                if(form!=null){
                    http.setDoOutput(true);
                    http.setRequestProperty("Content-Type","application/x-www-form-urlencoded");
                    try(OutputStream out=http.getOutputStream()){out.write(form.getBytes(StandardCharsets.UTF_8));}
                }
                int status=http.getResponseCode();
                for(Map.Entry<String,List<String>> h:http.getHeaderFields().entrySet())
                    if("Set-Cookie".equalsIgnoreCase(h.getKey()))
                        for(String value:h.getValue())cookies.setCookie(url.toString(),value);
                if(status==200)try(InputStream input=http.getInputStream()){
                    return new String(read(input,4000000),StandardCharsets.UTF_8);
                }
                String next=http.getHeaderField("Location");
                if(status<300||status>=400||next==null)throw new IOException();
                url=new URL(url,next);
                form=null;
            } finally { http.disconnect(); }
        }
        throw new IOException();
    }
}
