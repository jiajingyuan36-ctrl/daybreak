import sys
from PIL import Image
fs=sys.argv[1].split(','); cols=min(5,len(fs)); rows=(len(fs)+cols-1)//cols
s=Image.new('RGB',(442*cols,778*rows),'#333')
for i,f in enumerate(fs): s.paste(Image.open(f'qa/t{float(f):.2f}.png').convert('RGB').resize((432,768)),((i%cols)*442,(i//cols)*778))
s.save('qa/sheet.jpg',quality=86)
