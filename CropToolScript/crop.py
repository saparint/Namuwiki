from PIL import Image, ImageChops
import sys
import os

def autocrop_image(image_path):
    img = Image.open(image_path)

    if img.mode in ('RGBA', 'LA'):
        bg = Image.new(img.mode, img.size, (0, 0, 0, 0))
    else:
        bg = Image.new(img.mode, img.size, img.getpixel((0, 0)))

    diff = ImageChops.difference(img, bg)
    bbox = diff.getbbox()

    if bbox:
        cropped = img.crop(bbox)

        base, ext = os.path.splitext(image_path)
        output_path = base + "_cropped" + ext
        cropped.save(output_path)
        print(f"✅ Saved: {output_path}")
    else:
        print("⚠️ 여백을 제거할 수 없음 (이미 깔끔한 이미지일 수 있음)")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        input("이미지 파일을 전달하지 않았습니다. Enter로 종료.")
        sys.exit(1)
    
    # 윈도우 한글 경로 대응
    image_path = sys.argv[1]
    autocrop_image(image_path)
