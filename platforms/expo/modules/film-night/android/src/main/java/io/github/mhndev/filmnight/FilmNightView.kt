package io.github.mhndev.filmnight

import android.annotation.SuppressLint
import android.content.Context
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.view.KeyEvent
import android.view.View
import android.webkit.CookieManager
import android.webkit.WebMessage
import android.webkit.WebMessagePort
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView
import java.io.ByteArrayInputStream
import java.io.File
import java.io.IOException
import java.util.concurrent.Executors
import org.json.JSONException
import org.json.JSONObject

/** The same page host as platforms/android MainActivity, as a view for the Expo app. */
@SuppressLint("SetJavaScriptEnabled", "ViewConstructor")
class FilmNightView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  private val onWatching by EventDispatcher()
  private val pool = Executors.newFixedThreadPool(4)
  private val main = Handler(Looper.getMainLooper())
  private var port: WebMessagePort? = null
  private var closed = false
  private val page = WebView(context)

  init {
    page.layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT)
    page.setBackgroundColor(0xff0c0c0f.toInt())
    page.isVerticalScrollBarEnabled = false
    page.isHorizontalScrollBarEnabled = false
    page.settings.apply {
      javaScriptEnabled = true
      domStorageEnabled = true
      allowFileAccess = false
      allowContentAccess = false
      mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
      mediaPlaybackRequiresUserGesture = false
      useWideViewPort = true
      loadWithOverviewMode = true
      setSupportZoom(false)
      textZoom = 100
    }
    CookieManager.getInstance().setAcceptThirdPartyCookies(page, false)
    Site.rememberDisplay(CookieManager.getInstance(), resources.displayMetrics.density)
    page.webViewClient = Client()
    addView(page)
    page.requestFocus()
    page.loadUrl(START)
  }

  private inner class Client : WebViewClient() {
    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
      val url = request.url.toString()
      return if (request.isForMainFrame) url != START else !url.startsWith(Site.ORIGIN + "/")
    }

    override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
      val url = request.url.toString()
      if (request.isForMainFrame && url != START) return missing()
      if (request.method == "GET" && Posters.owns(url))
        return WebResourceResponse("image/jpeg", null, Posters.open(File(context.cacheDir, "posters"), url))
      if (request.url.host != HOST) return null
      if (!url.startsWith("$ORIGIN/")) return missing()
      return asset(request.url.path.orEmpty().removePrefix("/"), request.requestHeaders["Range"])
    }

    override fun onPageFinished(view: WebView, url: String) {
      if (url == START && view.url == START && port == null && !closed) connect()
    }
  }

  private fun missing() =
    WebResourceResponse("text/plain", "utf-8", 404, "Not found", emptyMap(), ByteArrayInputStream(ByteArray(0)))

  private fun asset(path: String, range: String?): WebResourceResponse {
    if (!NAME.matches(path) || path.contains("..")) return missing()
    val type = TYPES[path.substringAfterLast('.')] ?: "application/octet-stream"
    return try {
      val wanted = range?.let(RANGE::matchEntire)
      if (path != "test.mp4" || wanted == null) return WebResourceResponse(type, null, context.assets.open("site/$path"))
      val data = context.assets.open("site/$path").use { Site.read(it, 4000000) }
      val first = wanted.groupValues[1].toInt()
      val last = minOf(data.size - 1, wanted.groupValues[2].toIntOrNull() ?: Int.MAX_VALUE)
      if (first > last) return missing()
      val headers = mapOf(
        "Content-Range" to "bytes $first-$last/${data.size}",
        "Content-Length" to "${last - first + 1}",
        "Accept-Ranges" to "bytes"
      )
      WebResourceResponse(type, null, 206, "Partial Content", headers, ByteArrayInputStream(data, first, last - first + 1))
    } catch (bad: IOException) {
      missing()
    } catch (bad: NumberFormatException) {
      missing()
    }
  }

  // Only the packaged main frame gets the port. No interface is added to iframes.
  private fun connect() {
    val (mine, theirs) = page.createWebMessageChannel()
    port = mine
    mine.setWebMessageCallback(object : WebMessagePort.WebMessageCallback() {
      override fun onMessage(endpoint: WebMessagePort, message: WebMessage) {
        if (closed || endpoint !== port || page.url != START) return
        try {
          answer(endpoint, JSONObject(message.data))
        } catch (bad: JSONException) {
          // Ignore malformed messages.
        }
      }
    })
    page.postWebMessage(WebMessage("FilmNight/1", arrayOf(theirs)), Uri.parse(ORIGIN))
  }

  private fun answer(endpoint: WebMessagePort, query: JSONObject) {
    if (query.optBoolean("exit")) {
      appContext.currentActivity?.finish()
      return
    }
    if (query.has("watching")) {
      val value = query.getBoolean("watching")
      page.keepScreenOn = value
      onWatching(mapOf("value" to value))
      return
    }
    val id = query.getInt("id")
    val path = query.getString("path")
    val form = if (query.isNull("body")) null else query.getString("body")
    pool.execute {
      val reply = JSONObject().put("id", id)
      try {
        reply.put("text", Site.load(path, form)).put("returnValue", true)
      } catch (failure: Exception) { // No request or response data in logs.
        reply.put("reason", if (failure is Site.Refused) failure.message else failure.javaClass.simpleName)
      }
      main.post { if (!closed && port === endpoint && page.url == START) endpoint.postMessage(WebMessage(reply.toString())) }
    }
  }

  fun press(key: String, type: String = "keydown") {
    if (!closed) page.evaluateJavascript("document.dispatchEvent(new KeyboardEvent('$type',{$key,bubbles:true}))", null)
  }

  override fun dispatchKeyEvent(event: KeyEvent): Boolean {
    val code = when (event.keyCode) {
      KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE -> 10252
      KeyEvent.KEYCODE_MEDIA_PLAY -> 415
      KeyEvent.KEYCODE_MEDIA_PAUSE -> 19
      KeyEvent.KEYCODE_MEDIA_STOP -> 413
      KeyEvent.KEYCODE_MEDIA_REWIND -> 412
      KeyEvent.KEYCODE_MEDIA_FAST_FORWARD -> 417
      else -> return super.dispatchKeyEvent(event)
    }
    press("keyCode:$code,repeat:${event.repeatCount > 0}", if (event.action == KeyEvent.ACTION_UP) "keyup" else "keydown")
    return true
  }

  override fun onWindowVisibilityChanged(visibility: Int) {
    super.onWindowVisibilityChanged(visibility)
    if (closed) return
    if (visibility == View.VISIBLE) {
      page.onResume()
      page.requestFocus()
    } else {
      page.evaluateJavascript("document.querySelectorAll('video').forEach(v=>v.pause())", null)
      page.onPause()
    }
  }

  fun close() {
    if (closed) return
    closed = true
    port?.close()
    port = null
    pool.shutdownNow()
    removeView(page)
    page.destroy()
  }

  private companion object {
    const val HOST = "appassets.androidplatform.net"
    const val ORIGIN = "https://$HOST"
    const val START = "$ORIGIN/index.html"
    val NAME = Regex("(art/)?[a-zA-Z0-9._-]+")
    val RANGE = Regex("bytes=([0-9]+)-([0-9]*)")
    val TYPES = mapOf(
      "html" to "text/html", "js" to "application/javascript", "css" to "text/css", "webp" to "image/webp",
      "png" to "image/png", "mp4" to "video/mp4", "txt" to "text/plain"
    )
  }
}
