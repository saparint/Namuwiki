const dropZone = document.getElementById("dropZone");
const preview = document.getElementById("preview");

// 색상 표시 (렌더링 전용 함수)
function renderColors(palette) {
  preview.innerHTML = "";

  palette.forEach(color => {
    const hex = "#" + ((1 << 24) + (color[0] << 16) + (color[1] << 8) + color[2])
      .toString(16)
      .slice(1)
      .toUpperCase();

    const div = document.createElement("div");
    div.className = "color-box";
    div.style.backgroundColor = hex;

    const span = document.createElement("span");
    span.innerText = hex;
    div.appendChild(span);

    div.onclick = () => {
      navigator.clipboard.writeText(hex);
      span.innerText = "복사됨!";
      setTimeout(() => (span.innerText = hex), 1000);
    };

    preview.appendChild(div);
  });
}

// 대표색 계산 및 세션 저장
function calcAverageColor(img) {
  const colorThief = new ColorThief();
  const palette = colorThief.getPalette(img, 5);
  renderColors(palette);

  // chrome.storage.session에 저장 (브라우저 재시작 시 초기화됨)
  chrome.storage.session.set({ savedPalette: palette });
}

// 이미지 처리
function handleImage(file) {
  const img = new Image();
  img.crossOrigin = "Anonymous"; // CORS 안전
  img.src = URL.createObjectURL(file);
  img.onload = () => calcAverageColor(img);
}

// 클릭 → 파일 선택
dropZone.addEventListener("click", () => {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.onchange = (e) => handleImage(e.target.files[0]);
  input.click();
});

// 드래그앤드롭
dropZone.addEventListener("dragover", (e) => e.preventDefault());
dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith("image/")) handleImage(file);
});

// Ctrl+V 붙여넣기
document.addEventListener("paste", (e) => {
  const items = e.clipboardData.items;
  for (const item of items) {
    if (item.type.startsWith("image/")) {
      handleImage(item.getAsFile());
      return;
    }
  }
});

// popup 열릴 때 저장된 색상 불러오기
document.addEventListener("DOMContentLoaded", () => {
  chrome.storage.session.get("savedPalette", (data) => {
    if (data.savedPalette) {
      renderColors(data.savedPalette);
    }
  });
});
