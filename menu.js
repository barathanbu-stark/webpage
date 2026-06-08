function renderMenu(container, onItemClick) {
  const items = getMenuItems();
  container.innerHTML = '';

  if (items.length === 0) {
    container.innerHTML = '<p class="empty-message">No menu items available.</p>';
    return;
  }

  items.forEach((item) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'menu-card';
    card.dataset.id = item.id;
    card.innerHTML = `
      <img src="${item.image}" alt="${item.name}" class="menu-card-img" onerror="this.src='images/placeholder.svg'">
      <div class="menu-card-body">
        <h3 class="menu-card-name">${item.name}</h3>
        <p class="menu-card-price">${formatCurrency(item.price)}</p>
      </div>
    `;
    card.addEventListener('click', () => onItemClick(item));
    container.appendChild(card);
  });
}
