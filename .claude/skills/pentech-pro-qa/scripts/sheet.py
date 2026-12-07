"""스크린샷 묶음 한 장: python3 sheet.py <파일 앞부분> <출력이름> [열=3] [칸 폭=640]
   ./shots/<앞부분>*.png 를 모아 ./view/<출력이름>.png 로 만든다."""
import sys, os, glob
from PIL import Image
D = os.getcwd()
prefix, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3
tw = int(sys.argv[4]) if len(sys.argv) > 4 else 640
files = sorted(glob.glob(f"{D}/shots/{prefix}*.png"))
ims = [Image.open(f).convert("RGB") for f in files]
th = int(ims[0].height * tw / ims[0].width)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw + (cols - 1) * 8, rows * th + (rows - 1) * 8), (255, 0, 255))
for i, im in enumerate(ims):
    sheet.paste(im.resize((tw, th)), ((i % cols) * (tw + 8), (i // cols) * (th + 8)))
os.makedirs(f"{D}/view", exist_ok=True)
sheet.save(f"{D}/view/{out}.png")
print(out, len(ims), sheet.size)
