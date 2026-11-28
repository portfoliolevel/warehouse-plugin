cask "warehouse" do
  version "0.1.2,20261123102633"
  sha256 "b8ec67b63f106df768a0839eb850dc0c9f38871007f99106d18cebe8d6baf730"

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
