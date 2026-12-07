cask "warehouse" do
  version "0.1.5,20261207110603"
  sha256 "870bd774823d176ae546386251dd6a8ec1128e03abc05c890fe66f10321cd7e3"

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
