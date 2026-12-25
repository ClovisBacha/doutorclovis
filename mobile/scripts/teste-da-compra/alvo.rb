require "xcodeproj"
raiz, fonte = ARGV
pj = Xcodeproj::Project.open("#{raiz}/MeEsperta.xcodeproj")
app = pj.targets.find { |t| t.name == "MeEsperta" }
t = pj.new_target(:ui_test_bundle, "CompraTests", :ios, "18.0")
t.add_dependency(app)
g = pj.new_group("CompraTests", fonte)
t.add_file_references([g.new_file("#{fonte}/CompraTests.swift")])
t.add_resources([g.new_file("#{fonte}/Plus.storekit")])
t.build_configurations.each do |c|
  c.build_settings.merge!("PRODUCT_BUNDLE_IDENTIFIER"=>"br.com.obstetrica.app.compratests","GENERATE_INFOPLIST_FILE"=>"YES","PRODUCT_NAME"=>"CompraTests","SWIFT_VERSION"=>"5.0","TEST_TARGET_NAME"=>"MeEsperta","CODE_SIGNING_ALLOWED"=>"YES","IPHONEOS_DEPLOYMENT_TARGET"=>"18.0")
end
pj.save
s = Xcodeproj::XCScheme.new
s.add_build_target(app); s.add_test_target(t); s.set_launch_target(app)
s.test_action.build_configuration = "Release"
s.save_as(pj.path, "Compra", true)
