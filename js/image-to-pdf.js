
      fetch("../components/footer.html")
        .then((response) => response.text())
        .then((data) => {
          document.getElementById("footer-placeholder").innerHTML = data;
        });

      const uploadArea = document.getElementById("uploadArea");
      const imageFilesInput = document.getElementById("imageFiles");
      const previewContainer = document.getElementById("previewContainer");
      const convertBtn = document.getElementById("convertBtn");
      const progressContainer = document.querySelector(".progress-container");
      const progressBar = document.querySelector(".progress-bar");
      const progressText = document.getElementById("progressText");

      let images = [];

      // Click upload
      uploadArea.addEventListener("click", () => imageFilesInput.click());

      // Drag & drop
      uploadArea.addEventListener("dragover", (e) => {
        e.preventDefault();
        uploadArea.classList.add("dragover");
      });
      uploadArea.addEventListener("dragleave", () => {
        uploadArea.classList.remove("dragover");
      });
      uploadArea.addEventListener("drop", (e) => {
        e.preventDefault();
        uploadArea.classList.remove("dragover");
        handleFiles(e.dataTransfer.files);
      });

      // Handle file input
      imageFilesInput.addEventListener("change", () => {
        handleFiles(imageFilesInput.files);
      });

      function handleFiles(files) {
        Array.from(files).forEach((file) => {
          if (!file.type.startsWith("image/")) return;
          images.push(file);
          const reader = new FileReader();
          reader.onload = (e) => {
            const previewItem = document.createElement("div");
            previewItem.classList.add("preview-item");
            const img = document.createElement("img");
            img.src = e.target.result;
            const removeBtn = document.createElement("button");
            removeBtn.innerHTML = "&times;";
            removeBtn.classList.add("remove-btn");
            removeBtn.onclick = () => {
              images = images.filter((i) => i !== file);
              previewContainer.removeChild(previewItem);
            };
            previewItem.appendChild(img);
            previewItem.appendChild(removeBtn);
            previewContainer.appendChild(previewItem);
          };
          reader.readAsDataURL(file);
        });
      }

      // Convert images to PDF
      convertBtn.addEventListener("click", () => {
        if (images.length === 0) {
          alert("Please upload at least one image!");
          return;
        }

        progressContainer.style.display = "block";
        progressBar.style.width = "0%";
        progressText.textContent = "Preparing PDF...";

        const jsPDFScript = document.createElement("script");
        jsPDFScript.src =
          "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
        jsPDFScript.onload = () => {
          const { jsPDF } = window.jspdf;
          const pdf = new jsPDF({
            format: document.getElementById("pdfPageSize").value,
            orientation: document.getElementById("pdfOrientation").value,
          });

          let completed = 0;

          images.forEach((file, index) => {
            const reader = new FileReader();
            reader.onload = (e) => {
              const imgData = e.target.result;
              const img = new Image();
              img.src = imgData;
              img.onload = function () {
                const pdfWidth = pdf.internal.pageSize.getWidth();
                const pdfHeight = pdf.internal.pageSize.getHeight();
                let ratio = Math.min(pdfWidth / img.width, pdfHeight / img.height);
                let imgWidth = img.width * ratio;
                let imgHeight = img.height * ratio;
                let x = (pdfWidth - imgWidth) / 2;
                let y = (pdfHeight - imgHeight) / 2;

                if (index !== 0) pdf.addPage();
                pdf.addImage(imgData, "JPEG", x, y, imgWidth, imgHeight);

                completed++;
                progressBar.style.width = `${Math.round((completed / images.length) * 100)}%`;
                progressText.textContent = `Processing image ${completed} of ${images.length}`;

                if (completed === images.length) {
                  pdf.save("ConvertedImages.pdf");
                  progressText.textContent = "Conversion Completed!";
                }
              };
            };
            reader.readAsDataURL(file);
          });
        };
        document.body.appendChild(jsPDFScript);
      });
    
