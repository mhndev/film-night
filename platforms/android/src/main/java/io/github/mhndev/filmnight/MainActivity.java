package io.github.mhndev.filmnight;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.webkit.*;
import java.io.*;
import java.net.URLConnection;
import java.util.*;
import java.util.concurrent.*;
import org.json.JSONObject;

public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net";
    private static final String START = ORIGIN + "/index.html";
    private final ExecutorService pool = Executors.newFixedThreadPool(4);
    private WebMessagePort port;
    private WebView page;
    private String invitation;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        page = new WebView(this);
        WebSettings settings = page.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(page, false);
        Site.rememberDisplay(CookieManager.getInstance(),getResources().getDisplayMetrics().density);
        page.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
                if (r.isForMainFrame()) return !START.equals(r.getUrl().toString());
                return !r.getUrl().toString().startsWith(Site.ORIGIN + "/");
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (r.isForMainFrame() && !START.equals(u.toString())) return missing();
                if ("GET".equals(r.getMethod()) && Posters.owns(u.toString()))
                    return new WebResourceResponse("image/jpeg",null,
                        Posters.open(new File(getCacheDir(),"posters"),u.toString()));
                if (!"appassets.androidplatform.net".equals(u.getHost())) return null;
                if (!u.toString().startsWith(ORIGIN + "/")) return missing();
                if (u.getEncodedPath().startsWith("/shrink/"))
                    return new WebResourceResponse("image/jpeg",null,
                        Posters.shrink(new File(getCacheDir(),"posters"),getAssets(),u.getEncodedPath()));
                return asset(u.getPath().substring(1),r.getRequestHeaders().get("Range"));
            }
            @Override public void onPageFinished(WebView w, String address) {
                if (START.equals(address) && START.equals(w.getUrl()) && port==null) connect();
            }
        });
        setContentView(page);
        page.setSystemUiVisibility(View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        page.requestFocus();
        // A restored activity still has its first intent. Do not join that room again.
        if (state==null) invite(getIntent());
        page.loadUrl(START);
    }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        invite(intent);
    }

    // Any app can send this link, so pass on a room code and nothing else.
    private void invite(Intent intent) {
        Uri link=intent==null?null:intent.getData();
        if (link==null || !"filmnight".equals(link.getScheme()) || !"join".equals(link.getHost())) return;
        String code=link.getLastPathSegment();
        if (code==null || !code.matches("[2-9A-HJKMNP-Z]{6}")) return;
        invitation=code;
        sendInvitation();
    }

    private void sendInvitation() {
        if (port==null || invitation==null) return;
        port.postMessage(new WebMessage("{\"join\":\""+invitation+"\"}"));
        invitation=null;
    }

    private WebResourceResponse missing() {
        return new WebResourceResponse("text/plain","utf-8",404,"Not found",Collections.emptyMap(),
            new ByteArrayInputStream(new byte[0]));
    }

    private WebResourceResponse asset(String path, String range) {
        if (!path.matches("(art/)?[a-zA-Z0-9._-]+") || path.contains("..")) return missing();
        String type = URLConnection.guessContentTypeFromName(path);
        if (path.endsWith(".js")) type="application/javascript";
        if (path.endsWith(".css")) type="text/css";
        if (path.endsWith(".webp")) type="image/webp";
        if (path.endsWith(".mp4")) type="video/mp4";
        try {
            if (path.equals("test.mp4") && range!=null && range.matches("bytes=[0-9]+-[0-9]*")) {
                try (InputStream input=getAssets().open(path)) {
                    byte[] data=Site.read(input, 4000000);
                    String[] parts=range.substring(6).split("-");
                    int first=Integer.parseInt(parts[0]);
                    int last=parts.length==1?data.length-1:Math.min(data.length-1,Integer.parseInt(parts[1]));
                    if (first>last) return missing();
                    Map<String,String> headers=new HashMap<>();
                    headers.put("Content-Range","bytes "+first+"-"+last+"/"+data.length);
                    headers.put("Content-Length",Integer.toString(last-first+1));
                    headers.put("Accept-Ranges","bytes");
                    return new WebResourceResponse(type,null,206,"Partial Content",headers,
                        new ByteArrayInputStream(data,first,last-first+1));
                }
            }
            return new WebResourceResponse(type,null,getAssets().open(path));
        } catch (IOException | NumberFormatException bad) { return missing(); }
    }

    // Only the packaged main frame gets the port. No interface is added to iframes.
    private void connect() {
        WebMessagePort[] pair=page.createWebMessageChannel();
        port=pair[0];
        port.setWebMessageCallback(new WebMessagePort.WebMessageCallback(){
            @Override public void onMessage(WebMessagePort endpoint,WebMessage msg) {
                if (endpoint!=port || !START.equals(page.getUrl())) return;
                try {
                    JSONObject query=new JSONObject(msg.getData());
                    if (query.optBoolean("exit")) { finish();return; }
                    int id=query.getInt("id");
                    pool.execute(()->{
                        JSONObject reply=new JSONObject();
                        try {
                            reply.put("id",id);
                            reply.put("text",Site.load(query.getString("path"),
                                query.isNull("body")?null:query.getString("body")));
                            reply.put("returnValue",true);
                        } catch(Exception failure) { // No request or response data in logs.
                            try {
                                reply.put("reason",failure instanceof Site.Refused?failure.getMessage()
                                    :failure.getClass().getSimpleName());
                            } catch(org.json.JSONException ignored) { }
                        }
                        runOnUiThread(()->{
                            if (port==endpoint && START.equals(page.getUrl()))
                                port.postMessage(new WebMessage(reply.toString()));
                        });
                    });
                } catch(Exception bad) { /* Ignore malformed messages. */ }
            }
        });
        page.postWebMessage(new WebMessage("FilmNight/1", new WebMessagePort[]{pair[1]}),Uri.parse(ORIGIN));
        sendInvitation();
    }

    @Override public void onBackPressed() {
        page.evaluateJavascript("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',keyCode:27,bubbles:true}))", null);
    }
    @Override public boolean dispatchKeyEvent(KeyEvent event) {
        int code;
        switch(event.getKeyCode()) {
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE:code=10252;break;
            case KeyEvent.KEYCODE_MEDIA_PLAY:code=415;break;
            case KeyEvent.KEYCODE_MEDIA_PAUSE:code=19;break;
            case KeyEvent.KEYCODE_MEDIA_STOP:code=413;break;
            case KeyEvent.KEYCODE_MEDIA_REWIND:code=412;break;
            case KeyEvent.KEYCODE_MEDIA_FAST_FORWARD:code=417;break;
            default:return super.dispatchKeyEvent(event);
        }
        String action=event.getAction()==KeyEvent.ACTION_UP?"keyup":"keydown";
        page.evaluateJavascript("document.dispatchEvent(new KeyboardEvent('"+action+"',{keyCode:"+code+
            ",repeat:"+(event.getRepeatCount()>0)+",bubbles:true}))",null);
        return true;
    }
    @Override protected void onPause() {
        page.evaluateJavascript("document.querySelectorAll('video').forEach(v=>v.pause())",null);
        page.onPause();
        super.onPause();
    }
    @Override protected void onResume() { super.onResume();page.onResume(); }
    @Override protected void onDestroy() {
        if(port!=null){port.close();port=null;}
        pool.shutdownNow();
        page.destroy();
        super.onDestroy();
    }
}
