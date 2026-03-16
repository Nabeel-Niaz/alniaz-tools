// ===============================
// Load Footer
// ===============================
fetch("../components/footer.html")
  .then(res => res.text())
  .then(data => document.getElementById("footer-placeholder").innerHTML = data);

// ===============================
// Elements
// ===============================
const uploadArea = document.getElementById("uploadArea");
const imageFilesInput = document.getElementById("imageFiles");
const previewContainer = document.getElementById("previewContainer");
const convertBtn = document.getElementById("convertBtn");
const clearBtn = document.getElementById("clearBtn");
const progressContainer = document.querySelector(".progress-container");
const progressBar = document.querySelector(".progress-bar");
const progressText = document.getElementById("progressText");
const uploadInstructions = document.getElementById("uploadInstructions");
const imageCount = document.getElementById("imageCount");
const loadingSpinner = document.getElementById("loadingSpinner");

let images = [];

// ===============================
// Click Upload
// ===============================
uploadArea.addEventListener("click", () => imageFilesInput.click());

// ===============================
// Drag & Drop
// ===============================
uploadArea.addEventListener("dragover", e => { e.preventDefault(); uploadArea.classList.add("dragover"); });
uploadArea.addEventListener("dragleave", () => uploadArea.classList.remove("dragover"));
uploadArea.addEventListener("drop", e => {
  e.preventDefault();
  uploadArea.classList.remove("dragover");
  handleFiles(e.dataTransfer.files);
});

// At the end of handleFiles
function handleFiles(files){
  if(files.length === 0) return;
  uploadInstructions.style.display = "none";

  Array.from(files).forEach((file)=>{
    if(!file.type.startsWith("image/")) return;
    if(images.includes(file)) return;

    images.push(file);

    const reader = new FileReader();
    reader.onload = e => {
      const previewItem = document.createElement("div");
      previewItem.classList.add("preview-item");
      previewItem.dataset.index = images.length - 1;

      const img = document.createElement("img");
      img.src = e.target.result;

      const name = document.createElement("p");
      name.textContent = file.name;

      const removeBtn = document.createElement("button");
      removeBtn.innerHTML = "&times;";
      removeBtn.classList.add("remove-btn");
      removeBtn.onclick = () => {
        images = images.filter(i => i !== file);
        previewContainer.removeChild(previewItem);
        updateImageCount();
        if(images.length===0) uploadInstructions.style.display = "block";
      };

      previewItem.appendChild(img);
      previewItem.appendChild(name);
      previewItem.appendChild(removeBtn);
      previewContainer.appendChild(previewItem);
      updateImageCount();
    };
    reader.readAsDataURL(file);
  });

  // ✅ Reset input so selecting same files again works
  imageFilesInput.value = "";
}

// ===============================
// File Input
// ===============================
imageFilesInput.addEventListener("change", () => handleFiles(imageFilesInput.files));

// ===============================
// Handle Files
// ===============================
function handleFiles(files){
  if(files.length === 0) return;
  uploadInstructions.style.display = "none";

  Array.from(files).forEach((file)=>{
    if(!file.type.startsWith("image/")) return;
    if(images.includes(file)) return;

    images.push(file);

    const reader = new FileReader();
    reader.onload = e => {
      const previewItem = document.createElement("div");
      previewItem.classList.add("preview-item");
      previewItem.dataset.index = images.length - 1;

      const img = document.createElement("img");
      img.src = e.target.result;

      const name = document.createElement("p");
      name.textContent = file.name;

      const removeBtn = document.createElement("button");
      removeBtn.innerHTML = "&times;";
      removeBtn.classList.add("remove-btn");
      removeBtn.onclick = () => {
        images = images.filter(i => i !== file);
        previewContainer.removeChild(previewItem);
        updateImageCount();
        if(images.length===0) uploadInstructions.style.display = "block";
      };

      previewItem.appendChild(img);
      previewItem.appendChild(name);
      previewItem.appendChild(removeBtn);
      previewContainer.appendChild(previewItem);
      updateImageCount();
    };
    reader.readAsDataURL(file);
  });
}

// ===============================
// Update Image Count
// ===============================
function updateImageCount(){
  imageCount.textContent = `${images.length} image(s) selected`;
}

// ===============================
// Clear All Button
// ===============================
clearBtn.addEventListener("click", () => {
  images = [];
  previewContainer.innerHTML = "";
  updateImageCount();
  uploadInstructions.style.display = "block";
});

// ===============================
// Make preview sortable (drag & drop reorder)
new Sortable(previewContainer, {
  animation:150,
  onEnd:()=> {
    const newOrder = [];
    const items = previewContainer.querySelectorAll(".preview-item");
    items.forEach(item => {
      const idx = item.dataset.index;
      newOrder.push(images[idx]);
    });
    images = newOrder;
    // update dataset indexes
    items.forEach((item,i)=> item.dataset.index = i);
  }
});

// ===============================
// Convert Images → PDF
// ===============================
convertBtn.addEventListener("click", ()=>{
  if(images.length === 0) { alert("Please upload at least one image!"); return; }

  progressContainer.style.display = "block";
  progressBar.style.width = "0%";
  progressText.textContent = "Preparing PDF...";
  loadingSpinner.style.display = "block";

  const jsPDFScript = document.createElement("script");
  jsPDFScript.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
  jsPDFScript.onload = ()=>{
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
      format: document.getElementById("pdfPageSize").value,
      orientation: document.getElementById("pdfOrientation").value
    });

    let completed = 0;
    images.forEach((file,index)=>{
      const reader = new FileReader();
      reader.onload = e => {
        const imgData = e.target.result;
        const img = new Image();
        img.src = imgData;
        img.onload = ()=>{
          const pdfWidth = pdf.internal.pageSize.getWidth();
          const pdfHeight = pdf.internal.pageSize.getHeight();
          let ratio = Math.min(pdfWidth / img.width, pdfHeight / img.height);
          let imgWidth = img.width * ratio;
          let imgHeight = img.height * ratio;
          let x = (pdfWidth - imgWidth)/2;
          let y = (pdfHeight - imgHeight)/2;
          if(index !== 0) pdf.addPage();
          pdf.addImage(imgData,"JPEG",x,y,imgWidth,imgHeight);

          completed++;
          progressBar.style.width = `${Math.round((completed/images.length)*100)}%`;
          progressText.textContent = `Processing image ${completed} of ${images.length}`;

          if(completed===images.length){
            pdf.save("ConvertedImages.pdf");
            progressText.textContent = "Conversion Completed!";
            loadingSpinner.style.display = "none";
            resetTool();
          }
        };
      };
      reader.readAsDataURL(file);
    });
  };
  document.body.appendChild(jsPDFScript);
});

// ===============================
// Reset Tool
// ===============================
function resetTool(){
  images = [];
  previewContainer.innerHTML = "";
  updateImageCount();
  uploadInstructions.style.display = "block";
}