# src.html → 1つの index.html（フォントは使う文字だけに絞って埋め込む・GSAP も中に入れる）
import base64, io, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont
src = open("src.html", encoding="utf-8").read()
chars = set(src) | set("0123456789:%+分時間")
text = "".join(sorted(c for c in chars if ord(c) >= 32))
def sub(path, flavor="woff"):
    opts = subset.Options(); opts.flavor = flavor; opts.layout_features = ["*"]; opts.name_IDs = ["*"]
    f = TTFont(path); s = subset.Subsetter(opts); s.populate(text=text); s.subset(f)
    b = io.BytesIO(); f.flavor = flavor; f.save(b); return base64.b64encode(b.getvalue()).decode()
faces = [("Dela", "DelaGothicOne-Regular.ttf", 400), ("Klee", "KleeOne-SemiBold.ttf", 400), ("Lond", "LondrinaSolid-Black.ttf", 400),
         ("BIZ", "BIZUDPGothic-Regular.ttf", 400), ("BIZ", "BIZUDPGothic-Bold.ttf", 700)]
css = "\n".join(f'@font-face{{font-family:{n};src:url(data:font/woff;base64,{sub("fonts/"+p)}) format("woff");font-weight:{w}}}' for n, p, w in faces)
out = re.sub(r"/\*FONTS\*/.*?/\*/FONTS\*/", lambda m: css, src, flags=re.S)
gs = open("node_modules/gsap/dist/gsap.min.js", encoding="utf-8").read()
out = re.sub(r"<!--GSAP-->.*?<!--/GSAP-->", lambda m: "<script>" + gs + "</script>", out, flags=re.S)
open(sys.argv[1], "w", encoding="utf-8").write(out)
print(len(out) // 1024, "KB")
