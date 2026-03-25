
// KickSphere - Add Product Page


document.addEventListener('DOMContentLoaded', () => {
  // Image preview
  const imageInput = document.getElementById('productImage');
  imageInput.addEventListener('input', () => {
    const url = imageInput.value.trim();
    const preview = document.getElementById('imagePreview');
    const img = document.getElementById('previewImg');
    
    if (url) {
      img.src = url;
      img.onload = () => { preview.style.display = 'block'; };
      img.onerror = () => { preview.style.display = 'none'; };
    } else {
      preview.style.display = 'none';
    }
  });
});

async function handleAddProduct(e) {
  e.preventDefault();

  const submitBtn = document.getElementById('submitBtn');
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<div class="spinner" style="width:20px;height:20px;margin:0;border-width:2px;"></div> Adding...';

  try {
    const productData = {
      name: document.getElementById('productName').value.trim(),
      brand: document.getElementById('productBrand').value.trim(),
      description: document.getElementById('productDescription').value.trim(),
      price: parseFloat(document.getElementById('productPrice').value),
      stock: parseInt(document.getElementById('productStock').value),
      category: document.getElementById('productCategory').value,
      sizes: document.getElementById('productSizes').value.split(',').map(s => parseInt(s.trim())).filter(s => !isNaN(s)),
      image: document.getElementById('productImage').value.trim() || undefined
    };

    // Validation
    if (productData.sizes.length === 0) {
      throw new Error('Please enter at least one valid size');
    }

    const result = await apiFetch('/api/products', {
      method: 'POST',
      body: JSON.stringify(productData)
    });

    showToast(`"${result.name}" added successfully!`, 'success');
    
    // Reset form
    document.getElementById('addProductForm').reset();
    clearPreview();

    // Redirect after short delay
    setTimeout(() => {
      window.location.href = `product-detail.html?id=${result._id}`;
    }, 1500);

  } catch (error) {
    showToast(error.message || 'Failed to add product', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Add Product';
  }
}

function clearPreview() {
  document.getElementById('imagePreview').style.display = 'none';
}
