cask "warehouse" do
  version "0.1.3,20261130105051"
  sha256 "74164367ef985ade220dd640262fe3cbf674d971a1ad53143e6ff224519805d6"

  url "https://storage.googleapis.com/warehouse-releases-7f3k9q/Warehouse-#{version.csv.first}-#{version.csv.second}.dmg"
  name "Warehouse"
  desc "Local personal data warehouse with read-only MCP access for AI clients"
  homepage "https://github.com/portfoliolevel/warehouse-plugin"

  livecheck do
    url "https://storage.googleapis.com/warehouse-releases-7f3k9q/appcast.xml"
    strategy :sparkle
  end

  auto_updates true
  depends_on macos: ">= :monterey"

  app "Warehouse.app"
  binary "#{appdir}/Warehouse.app/Contents/Helpers/warehouse"
end
