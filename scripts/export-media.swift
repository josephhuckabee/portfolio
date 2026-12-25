// Optional offline macOS export. Use ImageIO to retain GIF timing, omit source metadata.
import Foundation
import ImageIO
import CoreGraphics

func export(_ file: String, _ dest: String, _ type: String, _ size: Int) {
  let input = CGImageSourceCreateWithURL(URL(fileURLWithPath:file) as CFURL, nil)!
  let count = CGImageSourceGetCount(input)
  let output = CGImageDestinationCreateWithURL(URL(fileURLWithPath:dest) as CFURL,type as CFString,count,nil)!
  if count > 1 {
    CGImageDestinationSetProperties(output,[kCGImagePropertyGIFDictionary:[kCGImagePropertyGIFLoopCount:0]] as CFDictionary)
  }
  for i in 0..<count {
    let image = CGImageSourceCreateThumbnailAtIndex(input,i,[
      kCGImageSourceCreateThumbnailFromImageAlways:true,
      kCGImageSourceCreateThumbnailWithTransform:true,
      kCGImageSourceThumbnailMaxPixelSize:size
    ] as CFDictionary)!
    var options:[CFString:Any] = [kCGImageDestinationLossyCompressionQuality:0.78]
    if count>1, let info=CGImageSourceCopyPropertiesAtIndex(input,i,nil) as? [CFString:Any] {
      options[kCGImagePropertyGIFDictionary]=info[kCGImagePropertyGIFDictionary]
    }
    CGImageDestinationAddImage(output,image,options as CFDictionary)
  }
  if !CGImageDestinationFinalize(output) {print("Failed export",dest);exit(1)}
}
let marksOnly = CommandLine.arguments.contains("--marks")
if !marksOnly { export("pinkdust.gif","display/dusk-motion.gif","com.compuserve.gif",800) }
for name in try FileManager.default.contentsOfDirectory(atPath:"display") where name.hasSuffix(".webp") {
  if marksOnly && !name.contains("-mark-") { continue }
  let path="display/"+name
  let size=Int(name.dropLast(5).split(separator:"-").last!)!
  let width = name.hasPrefix("joseph-") ? Int(round(Double(size)*840/714)) : size
  export(String(path.dropLast(5+String(size).count))+"display.jpg",String(path.dropLast(4))+"avif","public.avif",width)
}
