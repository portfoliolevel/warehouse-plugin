cask "warehouse" do
  version "0.1.13,20261212204125"
  sha256 "82eee911b92744db5639e97e278635b53db2a090699e3f8aa6495a1947cc16d4"

  url "https://storage.googleapis.com/warehouse-releases-7f3k9q/Warehouse-#{version.csv.first}-#{version.csv.second}.dmg"
  name "Warehouse"
  desc "Local personal data warehouse with read-only MCP access for AI clients"
  homepage "https://github.com/portfoliolevel/warehouse-plugin"

  livecheck do
    url "https://storage.googleapis.com/warehouse-releases-7f3k9q/appcast.xml"
    strategy :sparkle
  end

  auto_updates true
  depends_on macos: :monterey

  app "Warehouse.app"
  binary "#{appdir}/Warehouse.app/Contents/Helpers/warehouse"
end
