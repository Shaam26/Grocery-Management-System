/**
 * ===== GROCERY ITEMS MANAGEMENT SYSTEM =====
 * A comprehensive web application for managing grocery shopping lists
 * Features: Add, Edit, Delete, Search, Filter, Sort, and Calculate totals
 * Data persistence using localStorage
 */

// ===== GLOBAL VARIABLES AND CONFIGURATION =====
let groceryItems = [];
let currentView = 'card'; // 'card' or 'table'
let editingItemId = null;

// Sample data for demonstration
const sampleItems = [
    {
        id: 1,
        name: "Organic Bananas",
        quantity: 6,
        price: 3.99,
        category: "Fruits & Vegetables"
    },
    {
        id: 2,
        name: "Whole Milk",
        quantity: 1,
        price: 4.29,
        category: "Dairy & Eggs"
    },
    {
        id: 3,
        name: "Chicken Breast",
        quantity: 2,
        price: 12.99,
        category: "Meat & Seafood"
    },
    {
        id: 4,
        name: "Whole Wheat Bread",
        quantity: 1,
        price: 2.99,
        category: "Bakery"
    },
    {
        id: 5,
        name: "Greek Yogurt",
        quantity: 4,
        price: 5.99,
        category: "Dairy & Eggs"
    }
];

// ===== DOM ELEMENTS =====
const groceryForm = document.getElementById('groceryForm');
const itemNameInput = document.getElementById('itemName');
const quantityInput = document.getElementById('quantity');
const priceInput = document.getElementById('price');
const categorySelect = document.getElementById('category');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const sortBySelect = document.getElementById('sortBy');
const clearAllBtn = document.getElementById('clearAllBtn');
const tableViewBtn = document.getElementById('tableViewBtn');
const cardViewBtn = document.getElementById('cardViewBtn');
const tableView = document.getElementById('tableView');
const cardView = document.getElementById('cardView');
const emptyState = document.getElementById('emptyState');
const itemsTableBody = document.getElementById('itemsTableBody');
const totalCostElement = document.getElementById('totalCost');
const itemCountElement = document.getElementById('itemCount');

// Modal elements
const editModal = new bootstrap.Modal(document.getElementById('editModal'));
const deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));
const editForm = document.getElementById('editForm');
const saveEditBtn = document.getElementById('saveEditBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🛒 Grocery Items Management System Initialized');
    
    // Load data from localStorage or use sample data
    loadDataFromStorage();
    
    // Set up event listeners
    setupEventListeners();
    
    // Initial render
    renderItems();
    updateTotalCost();
    updateItemCount();
    
    // Show welcome message if first time user
    if (groceryItems.length === 0) {
        showWelcomeMessage();
    }
});

/**
 * ===== DATA MANAGEMENT FUNCTIONS =====
 */

/**
 * Load grocery items from localStorage
 * If no data exists, use sample data for demonstration
 */
function loadDataFromStorage() {
    try {
        const savedItems = localStorage.getItem('groceryItems');
        if (savedItems) {
            groceryItems = JSON.parse(savedItems);
            console.log(`📦 Loaded ${groceryItems.length} items from storage`);
        } else {
            // Use sample data for first-time users
            groceryItems = [...sampleItems];
            saveDataToStorage();
            console.log('🎯 Initialized with sample data');
        }
    } catch (error) {
        console.error('❌ Error loading data from storage:', error);
        groceryItems = [...sampleItems];
    }
}

/**
 * Save grocery items to localStorage
 */
function saveDataToStorage() {
    try {
        localStorage.setItem('groceryItems', JSON.stringify(groceryItems));
        console.log(`💾 Saved ${groceryItems.length} items to storage`);
    } catch (error) {
        console.error('❌ Error saving data to storage:', error);
        showNotification('Error saving data', 'error');
    }
}

/**
 * Generate unique ID for new items
 */
function generateId() {
    return Date.now() + Math.random().toString(36).substr(2, 9);
}

/**
 * ===== EVENT LISTENERS SETUP =====
 */
function setupEventListeners() {
    // Form submission
    groceryForm.addEventListener('submit', handleAddItem);
    
    // Search and filter
    searchInput.addEventListener('input', debounce(handleSearch, 300));
    categoryFilter.addEventListener('change', handleFilter);
    sortBySelect.addEventListener('change', handleSort);
    
    // View toggle
    tableViewBtn.addEventListener('click', () => switchView('table'));
    cardViewBtn.addEventListener('click', () => switchView('card'));
    
    // Clear all items
    clearAllBtn.addEventListener('click', handleClearAll);
    
    // Modal events
    saveEditBtn.addEventListener('click', handleSaveEdit);
    confirmDeleteBtn.addEventListener('click', handleConfirmDelete);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Form validation
    groceryForm.addEventListener('input', handleFormValidation);
}

/**
 * ===== FORM HANDLING FUNCTIONS =====
 */

/**
 * Handle adding new grocery item
 */
function handleAddItem(event) {
    event.preventDefault();
    
    // Validate form
    if (!groceryForm.checkValidity()) {
        event.stopPropagation();
        groceryForm.classList.add('was-validated');
        return;
    }
    
    // Get form data
    const itemData = {
        id: generateId(),
        name: itemNameInput.value.trim(),
        quantity: parseInt(quantityInput.value),
        price: parseFloat(priceInput.value),
        category: categorySelect.value
    };
    
    // Add item to array
    groceryItems.push(itemData);
    
    // Save to storage
    saveDataToStorage();
    
    // Reset form
    groceryForm.reset();
    groceryForm.classList.remove('was-validated');
    
    // Re-render items
    renderItems();
    updateTotalCost();
    updateItemCount();
    
    // Show success notification
    showNotification(`✅ "${itemData.name}" added successfully!`, 'success');
    
    // Add animation to the new item
    setTimeout(() => {
        const newItemElement = document.querySelector(`[data-item-id="${itemData.id}"]`);
        if (newItemElement) {
            newItemElement.classList.add('fade-in');
        }
    }, 100);
    
    console.log('➕ Added new item:', itemData);
}

/**
 * Handle form validation in real-time
 */
function handleFormValidation(event) {
    const target = event.target;
    
    // Custom validation for item name
    if (target.id === 'itemName') {
        const value = target.value.trim();
        if (value.length < 2) {
            target.setCustomValidity('Item name must be at least 2 characters long');
        } else if (groceryItems.some(item => item.name.toLowerCase() === value.toLowerCase())) {
            target.setCustomValidity('This item already exists in your list');
        } else {
            target.setCustomValidity('');
        }
    }
    
    // Custom validation for quantity
    if (target.id === 'quantity') {
        const value = parseInt(target.value);
        if (value < 1 || value > 999) {
            target.setCustomValidity('Quantity must be between 1 and 999');
        } else {
            target.setCustomValidity('');
        }
    }
    
    // Custom validation for price
    if (target.id === 'price') {
        const value = parseFloat(target.value);
        if (value < 0 || value > 9999.99) {
            target.setCustomValidity('Price must be between $0.00 and $9999.99');
        } else {
            target.setCustomValidity('');
        }
    }
}

/**
 * ===== ITEM MANAGEMENT FUNCTIONS =====
 */

/**
 * Handle editing an item
 */
function handleEditItem(itemId) {
    const item = groceryItems.find(item => item.id === itemId);
    if (!item) return;
    
    // Populate edit form
    document.getElementById('editItemId').value = item.id;
    document.getElementById('editItemName').value = item.name;
    document.getElementById('editQuantity').value = item.quantity;
    document.getElementById('editPrice').value = item.price;
    document.getElementById('editCategory').value = item.category;
    
    editingItemId = itemId;
    editModal.show();
    
    console.log('✏️ Editing item:', item);
}

/**
 * Handle saving edited item
 */
function handleSaveEdit() {
    const itemId = document.getElementById('editItemId').value;
    const name = document.getElementById('editItemName').value.trim();
    const quantity = parseInt(document.getElementById('editQuantity').value);
    const price = parseFloat(document.getElementById('editPrice').value);
    const category = document.getElementById('editCategory').value;
    
    // Validate data
    if (!name || quantity < 1 || price < 0 || !category) {
        showNotification('Please fill all fields correctly', 'error');
        return;
    }
    
    // Find and update item
    const itemIndex = groceryItems.findIndex(item => item.id === itemId);
    if (itemIndex !== -1) {
        const oldName = groceryItems[itemIndex].name;
        groceryItems[itemIndex] = {
            id: itemId,
            name,
            quantity,
            price,
            category
        };
        
        // Save to storage
        saveDataToStorage();
        
        // Re-render items
        renderItems();
        updateTotalCost();
        
        // Close modal
        editModal.hide();
        
        // Show success notification
        showNotification(`✅ "${oldName}" updated successfully!`, 'success');
        
        console.log('💾 Updated item:', groceryItems[itemIndex]);
    }
}

/**
 * Handle deleting an item
 */
function handleDeleteItem(itemId) {
    const item = groceryItems.find(item => item.id === itemId);
    if (!item) return;
    
    // Show confirmation modal
    document.getElementById('deleteItemName').textContent = item.name;
    confirmDeleteBtn.setAttribute('data-item-id', itemId);
    deleteModal.show();
    
    console.log('🗑️ Preparing to delete item:', item);
}

/**
 * Handle confirmed deletion
 */
function handleConfirmDelete() {
    const itemId = confirmDeleteBtn.getAttribute('data-item-id');
    const itemIndex = groceryItems.findIndex(item => item.id === itemId);
    
    if (itemIndex !== -1) {
        const deletedItem = groceryItems[itemIndex];
        
        // Add fade-out animation
        const itemElement = document.querySelector(`[data-item-id="${itemId}"]`);
        if (itemElement) {
            itemElement.style.transition = 'all 0.3s ease-out';
            itemElement.style.opacity = '0';
            itemElement.style.transform = 'translateX(-20px)';
            
            setTimeout(() => {
                // Remove from array
                groceryItems.splice(itemIndex, 1);
                
                // Save to storage
                saveDataToStorage();
                
                // Re-render items
                renderItems();
                updateTotalCost();
                updateItemCount();
                
                // Show success notification
                showNotification(`🗑️ "${deletedItem.name}" deleted successfully!`, 'success');
                
                console.log('🗑️ Deleted item:', deletedItem);
            }, 300);
        } else {
            // Fallback if element not found
            groceryItems.splice(itemIndex, 1);
            saveDataToStorage();
            renderItems();
            updateTotalCost();
            updateItemCount();
            showNotification(`🗑️ "${deletedItem.name}" deleted successfully!`, 'success');
        }
    }
    
    deleteModal.hide();
}

/**
 * Handle clearing all items
 */
function handleClearAll() {
    if (groceryItems.length === 0) {
        showNotification('Your grocery list is already empty', 'info');
        return;
    }
    
    if (confirm(`Are you sure you want to delete all ${groceryItems.length} items? This action cannot be undone.`)) {
        groceryItems = [];
        saveDataToStorage();
        renderItems();
        updateTotalCost();
        updateItemCount();
        showNotification('🧹 All items cleared successfully!', 'success');
        console.log('🧹 Cleared all items');
    }
}

/**
 * ===== SEARCH, FILTER, AND SORT FUNCTIONS =====
 */

/**
 * Handle search functionality
 */
function handleSearch() {
    renderItems();
}

/**
 * Handle category filtering
 */
function handleFilter() {
    renderItems();
}

/**
 * Handle sorting
 */
function handleSort() {
    renderItems();
}

/**
 * Get filtered and sorted items based on current filters
 */
function getFilteredItems() {
    let filteredItems = [...groceryItems];
    
    // Apply search filter
    const searchTerm = searchInput.value.toLowerCase().trim();
    if (searchTerm) {
        filteredItems = filteredItems.filter(item =>
            item.name.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply category filter
    const categoryFilter = document.getElementById('categoryFilter').value;
    if (categoryFilter) {
        filteredItems = filteredItems.filter(item =>
            item.category === categoryFilter
        );
    }
    
    // Apply sorting
    const sortBy = sortBySelect.value;
    switch (sortBy) {
        case 'name':
            filteredItems.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'price-low':
            filteredItems.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filteredItems.sort((a, b) => b.price - a.price);
            break;
        case 'quantity-low':
            filteredItems.sort((a, b) => a.quantity - b.quantity);
            break;
        case 'quantity-high':
            filteredItems.sort((a, b) => b.quantity - a.quantity);
            break;
        default:
            break;
    }
    
    return filteredItems;
}

/**
 * ===== RENDERING FUNCTIONS =====
 */

/**
 * Render items based on current view mode
 */
function renderItems() {
    const filteredItems = getFilteredItems();
    
    if (filteredItems.length === 0) {
        showEmptyState();
    } else {
        hideEmptyState();
        if (currentView === 'table') {
            renderTableView(filteredItems);
        } else {
            renderCardView(filteredItems);
        }
    }
}

/**
 * Render items in table view
 */
function renderTableView(items) {
    itemsTableBody.innerHTML = '';
    
    items.forEach(item => {
        const row = document.createElement('tr');
        row.setAttribute('data-item-id', item.id);
        row.className = 'fade-in';
        
        const total = (item.quantity * item.price).toFixed(2);
        
        row.innerHTML = `
            <td>
                <strong>${escapeHtml(item.name)}</strong>
            </td>
            <td>
                <span class="badge bg-primary">${escapeHtml(item.category)}</span>
            </td>
            <td>
                <span class="fw-bold">${item.quantity}</span>
            </td>
            <td>
                <span class="text-success fw-bold">$${item.price.toFixed(2)}</span>
            </td>
            <td>
                <span class="text-success fw-bold">$${total}</span>
            </td>
            <td>
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-outline-primary btn-sm" 
                            onclick="handleEditItem('${item.id}')" title="Edit Item">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button type="button" class="btn btn-outline-danger btn-sm" 
                            onclick="handleDeleteItem('${item.id}')" title="Delete Item">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </td>
        `;
        
        itemsTableBody.appendChild(row);
    });
}

/**
 * Render items in card view
 */
function renderCardView(items) {
    cardView.innerHTML = '';
    
    items.forEach(item => {
        const col = document.createElement('div');
        col.className = 'col-md-6 col-lg-4 fade-in';
        col.setAttribute('data-item-id', item.id);
        
        const total = (item.quantity * item.price).toFixed(2);
        
        col.innerHTML = `
            <div class="card item-card h-100">
                <div class="card-header">
                    <h5 class="item-name mb-0">${escapeHtml(item.name)}</h5>
                </div>
                <div class="card-body">
                    <div class="item-category mb-3">
                        ${escapeHtml(item.category)}
                    </div>
                    
                    <div class="item-details mb-3">
                        <div class="item-detail">
                            <div class="label">Quantity</div>
                            <div class="value">${item.quantity}</div>
                        </div>
                        <div class="item-detail">
                            <div class="label">Price</div>
                            <div class="value">$${item.price.toFixed(2)}</div>
                        </div>
                        <div class="item-detail">
                            <div class="label">Total</div>
                            <div class="value item-total">$${total}</div>
                        </div>
                    </div>
                    
                    <div class="item-actions">
                        <button type="button" class="btn btn-outline-primary btn-sm" 
                                onclick="handleEditItem('${item.id}')" title="Edit Item">
                            <i class="fas fa-edit me-1"></i>Edit
                        </button>
                        <button type="button" class="btn btn-outline-danger btn-sm" 
                                onclick="handleDeleteItem('${item.id}')" title="Delete Item">
                            <i class="fas fa-trash-alt me-1"></i>Delete
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        cardView.appendChild(col);
    });
}

/**
 * Show empty state when no items
 */
function showEmptyState() {
    tableView.style.display = 'none';
    cardView.style.display = 'none';
    emptyState.style.display = 'block';
}

/**
 * Hide empty state when items exist
 */
function hideEmptyState() {
    emptyState.style.display = 'none';
    if (currentView === 'table') {
        tableView.style.display = 'block';
        cardView.style.display = 'none';
    } else {
        tableView.style.display = 'none';
        cardView.style.display = 'block';
    }
}

/**
 * Switch between table and card view
 */
function switchView(view) {
    currentView = view;
    
    // Update button states
    if (view === 'table') {
        tableViewBtn.classList.remove('btn-outline-primary');
        tableViewBtn.classList.add('btn-primary');
        cardViewBtn.classList.remove('btn-primary');
        cardViewBtn.classList.add('btn-outline-primary');
    } else {
        cardViewBtn.classList.remove('btn-outline-primary');
        cardViewBtn.classList.add('btn-primary');
        tableViewBtn.classList.remove('btn-primary');
        tableViewBtn.classList.add('btn-outline-primary');
    }
    
    // Re-render items
    renderItems();
    
    console.log(`👁️ Switched to ${view} view`);
}

/**
 * ===== UTILITY FUNCTIONS =====
 */

/**
 * Update total cost display
 */
function updateTotalCost() {
    const total = groceryItems.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    totalCostElement.textContent = total.toFixed(2);
    
    // Add pulse animation when total changes
    totalCostElement.parentElement.classList.add('pulse');
    setTimeout(() => {
        totalCostElement.parentElement.classList.remove('pulse');
    }, 300);
}

/**
 * Update item count display
 */
function updateItemCount() {
    const count = groceryItems.length;
    itemCountElement.textContent = count;
}

/**
 * Show notification to user
 */
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = `
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.15);
    `;
    
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

/**
 * Show welcome message for first-time users
 */
function showWelcomeMessage() {
    setTimeout(() => {
        showNotification('👋 Welcome! We\'ve added some sample items to get you started. Feel free to add, edit, or delete them!', 'info');
    }, 1000);
}

/**
 * Escape HTML to prevent XSS attacks
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}

/**
 * Debounce function to limit API calls
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Handle keyboard shortcuts
 */
function handleKeyboardShortcuts(event) {
    // Ctrl/Cmd + N: Focus on item name input
    if ((event.ctrlKey || event.metaKey) && event.key === 'n') {
        event.preventDefault();
        itemNameInput.focus();
        showNotification('💡 Quick tip: Use Ctrl+N to quickly add new items!', 'info');
    }
    
    // Escape: Close modals
    if (event.key === 'Escape') {
        const openModal = document.querySelector('.modal.show');
        if (openModal) {
            bootstrap.Modal.getInstance(openModal).hide();
        }
    }
    
    // Ctrl/Cmd + F: Focus on search
    if ((event.ctrlKey || event.metaKey) && event.key === 'f') {
        event.preventDefault();
        searchInput.focus();
        searchInput.select();
    }
}

/**
 * ===== EXPORT/IMPORT FUNCTIONS (BONUS FEATURES) =====
 */

/**
 * Export grocery list to JSON file
 */
function exportGroceryList() {
    const dataStr = JSON.stringify(groceryItems, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `grocery-list-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    showNotification('📄 Grocery list exported successfully!', 'success');
}

/**
 * Import grocery list from JSON file
 */
function importGroceryList(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedItems = JSON.parse(e.target.result);
            if (Array.isArray(importedItems)) {
                groceryItems = importedItems;
                saveDataToStorage();
                renderItems();
                updateTotalCost();
                updateItemCount();
                showNotification(`📥 Successfully imported ${importedItems.length} items!`, 'success');
            } else {
                throw new Error('Invalid file format');
            }
        } catch (error) {
            showNotification('❌ Error importing file. Please check the file format.', 'error');
        }
    };
    reader.readAsText(file);
}

// ===== PERFORMANCE MONITORING =====
console.log('🚀 Grocery Items Management System loaded successfully!');
console.log('📊 Performance metrics:', {
    itemsLoaded: groceryItems.length,
    storageUsed: localStorage.getItem('groceryItems')?.length || 0,
    loadTime: performance.now()
});

// ===== SERVICE WORKER REGISTRATION (FOR OFFLINE SUPPORT) =====
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        // Note: You would need to create a service worker file for this to work
        // navigator.serviceWorker.register('/sw.js')
        //     .then(registration => console.log('SW registered'))
        //     .catch(registrationError => console.log('SW registration failed'));
    });
}