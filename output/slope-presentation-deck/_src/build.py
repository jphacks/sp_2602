# src.html → 1つの index.html（フォントは使う文字だけ・必要な太さだけにして埋め込む。GSAP も中に入れる）
import base64, io, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
src = open("src.html", encoding="utf-8").read()
text = "".join(sorted(c for c in set(src) | set("0123456789:%+") if ord(c) >= 32))
def sub(path, wght=None):
    f = TTFont(path)
    if wght: f = instancer.instantiateVariableFont(f, {"wght": wght})
    opts = subset.Options(); opts.flavor = "woff"; opts.layout_features = ["*"]
    s = subset.Subsetter(opts); s.populate(text=text); s.subset(f)
    b = io.BytesIO(); f.flavor = "woff"; f.save(b); return base64.b64encode(b.getvalue()).decode()
faces = [("Head", "NotoSansJP.ttf", 900, 900), ("Body", "BIZUDPGothic-Bold.ttf", None, 700), ("Body", "BIZUDPGothic-Regular.ttf", None, 400), ("Num", "LondrinaSolid-Black.ttf", None, 400)]
css = "\n".join(f'@font-face{{font-family:{n};src:url(data:font/woff;base64,{sub("fonts/"+p, v)}) format("woff");font-weight:{w}}}' for n, p, v, w in faces)
out = re.sub(r"/\*FONTS\*/.*?/\*/FONTS\*/", lambda m: css, src, flags=re.S)
gs = open("node_modules/gsap/dist/gsap.min.js", encoding="utf-8").read()
out = re.sub(r"<!--GSAP-->.*?<!--/GSAP-->", lambda m: "<script>" + gs + "</script>", out, flags=re.S)
open(sys.argv[1], "w", encoding="utf-8").write(out)
print(len(out) // 1024, "KB")
