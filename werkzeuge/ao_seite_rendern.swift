import PDFKit
// Nutzung: swift werkzeuge/ao_seite_rendern.swift <Kompendium.pdf> <Seite> <Höhe> public/ao/<Region>_s<Seite>.png
// Rendert die Seite 904 px breit und schneidet unten auf <Höhe> zu (Höhe = Wert h in index.html, AO_SEITEN)
import AppKit
// Rendert eine Seite mit Skala 1.5 (904 px breit) und schneidet unten auf die angegebene Höhe zu
let doc = PDFDocument(url: URL(fileURLWithPath: CommandLine.arguments[1]))!
let n = Int(CommandLine.arguments[2])!, hoehe = Int(CommandLine.arguments[3])!, ziel = CommandLine.arguments[4]
let page = doc.page(at: n-1)!
let box = page.bounds(for: .mediaBox)
let k: CGFloat = 1.5
let w = Int(box.width*k)
let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: w, pixelsHigh: hoehe, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
let cg = NSGraphicsContext(bitmapImageRep: rep)!.cgContext
cg.setFillColor(NSColor.white.cgColor); cg.fill(CGRect(x:0,y:0,width:w,height:hoehe))
cg.translateBy(x: 0, y: CGFloat(hoehe) - box.height*k)
cg.scaleBy(x: k, y: k)
page.draw(with: .mediaBox, to: cg)
try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: ziel))
print(ziel, w, hoehe)
