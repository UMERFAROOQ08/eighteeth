$products = @{
    "e-connect-pro" = "Eighteeth E-Connect Pro Endomotor";
    "curing-pen" = "Eighteeth Curing Pen";
    "e-pex-pro" = "Eighteeth E-Pex Pro";
    "brilliance-loupes" = "Eighteeth Brilliance Loupes";
    "e-xtreme" = "Eighteeth E-Xtreme Endomotor";
    "e-connect-s" = "Eighteeth E-Connect S";
    "e-value" = "Eighteeth E-Value Endomotor";
    "findpex" = "Eighteeth FindPex";
    "airpex" = "Eighteeth AirPex Locator";
    "fast-pack" = "Eighteeth Fast-Pack Obturation System";
    "fast-fill" = "Eighteeth Fast-Fill Obturation";
    "space-pack" = "Eighteeth Space-Pack Obturation";
    "hyperlight" = "Eighteeth HyperLight X-Ray";
    "nanopix" = "Eighteeth NanoPix sensor";
    "helios-600" = "Eighteeth Helios 600 Scanner";
    "finscan" = "Eighteeth FinScan F350"
}

New-Item -ItemType Directory -Force -Path ".\assets\products" | Out-Null

$wc = New-Object System.Net.WebClient
$wc.Headers.Add("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64)")

foreach ($p in $products.GetEnumerator()) {
    $key = $p.Key
    $query = [uri]::EscapeDataString($p.Value)
    $url = "https://www.bing.com/images/search?q=$query"
    
    try {
        $html = $wc.DownloadString($url)
        if ($html -match 'murl&quot;:&quot;(.*?)&quot;') {
            $imgUrl = $matches[1]
            Write-Host ("Downloading " + $key + " from " + $imgUrl)
            $dest = ".\assets\products\" + $key + ".jpg"
            Invoke-WebRequest -Uri $imgUrl -OutFile $dest -TimeoutSec 15
        } else {
            Write-Host ("No image found for " + $key)
        }
    } catch {
        Write-Host ("Failed for " + $key)
    }
}
Write-Host "DONE"
