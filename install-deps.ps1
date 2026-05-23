$env:Path += ';C:\Program Files\nodejs'

Write-Host "📦 Installing Server dependencies..." -ForegroundColor Cyan
cd C:\Users\HP\.gemini\antigravity-ide\scratch\spotify-clone\server
npm install

Write-Host "📦 Installing Client dependencies..." -ForegroundColor Cyan
cd C:\Users\HP\.gemini\antigravity-ide\scratch\spotify-clone\client
# Install existing dependencies first
npm install
# Install Firebase client-side SDK and Lucide icons
npm install firebase lucide-react

Write-Host "✅ All dependencies installed successfully!" -ForegroundColor Green
