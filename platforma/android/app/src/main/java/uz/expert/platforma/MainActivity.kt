package uz.expert.platforma

import android.annotation.SuppressLint
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.view.WindowManager
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity

private const val HOME = "https://masterpure-rgb.github.io/Expert/platforma/"
private val INSIDE = listOf("masterpure-rgb.github.io", "oybeknarzulloev.github.io", "assistent007.github.io")

class MainActivity : AppCompatActivity() {
    private lateinit var web: WebView

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Skrinşot, ekran yozuvi va «soʻnggi ilovalar» oynasidagi körinişni yopadi.
        window.setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE)
        web = WebView(this)
        setContentView(web)
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = true
            allowFileAccess = false
            allowContentAccess = false
        }
        web.setOnLongClickListener { true } // matnni belgilaş va rasmni saqlaş menyusi çiqmaydi
        web.isLongClickable = false
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val host = request.url.host ?: return true
                if (INSIDE.any { host == it }) return false
                startActivity(Intent(Intent.ACTION_VIEW, request.url)) // tölov va boşqa taşqi sahifalar brauzerda
                return true
            }
        }
        val start: Uri? = intent?.data
        web.loadUrl(if (start != null && start.host == "masterpure-rgb.github.io") start.toString() else HOME)
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() { if (web.canGoBack()) web.goBack() else finish() }
        })
    }
}
