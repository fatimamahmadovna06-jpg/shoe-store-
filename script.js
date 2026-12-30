const products = [
  {
    id: 1,
    name: "Red Runner",
    category: "Кроссовки",
    price: 850,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"
  },
  {
    id: 2,
    name: "Urban Classic",
    category: "Повседневная",
    price: 650,
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600"
  },
  {
    id: 3,
    name: "Street Motion",
    category: "Кроссовки",
    price: 920,
    image: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600"
  },
  {
    id: 4,
    name: "White Everyday",
    category: "Повседневная",
    price: 740,
    image: "https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=600"
  },
  {
    id: 5,
    name: "Sport Flex",
    category: "Кроссовки",
    price: 990,
    image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600"
  },
  {
    id: 6,
    name: "Classic Leather",
    category: "Повседневная",
    price: 1100,
    image: "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=600"
  }
];

const $ = id => document.getElementById(id);
const money = n => `${n.toLocaleString("ru-RU")} сомони`;

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

let cart = read("shoe_cart", []);
let favorites = read("shoe_favorites", []);
let profile = read("shoe_profile", {});

function save() {
  localStorage.setItem("shoe_cart", JSON.stringify(cart));
  localStorage.setItem("shoe_favorites", JSON.stringify(favorites));
  localStorage.setItem("shoe_profile", JSON.stringify(profile));
  $("count").textContent = cart.reduce((sum, item) => sum + item.qty, 0);
}

function render() {
  const query = $("search").value.toLowerCase().trim();
  const category = $("category").value;
  const sort = $("sort").value;

  const list = products.filter(p =>
    p.name.toLowerCase().includes(query) &&
    (!category || p.category === category)
  );

  if (sort === "asc") list.sort((a, b) => a.price - b.price);
  if (sort === "desc") list.sort((a, b) => b.price - a.price);

  $("products").innerHTML = list.map(p => `
    <article class="card">
      <img src="${p.image}" alt="${p.name}" loading="lazy">
      <h3>${p.name}</h3>
      <p>${p.category}</p>
      <p class="price">${money(p.price)}</p>
      <select id="size-${p.id}" aria-label="Размер">
        ${[36,37,38,39,40,41,42,43,44,45].map(s =>
          `<option value="${s}">${s} EU</option>`
        ).join("")}
      </select>
      <div class="actions">
        <button class="primary" onclick="addToCart(${p.id})">В корзину</button>
        <button onclick="toggleFavorite(${p.id})"
          aria-label="Избранное">${favorites.includes(p.id) ? "♥" : "♡"}</button>
      </div>
    </article>
  `).join("") || "<p>Товары не найдены.</p>";
}

function addToCart(id) {
  const size = Number($(`size-${id}`).value);
  const existing = cart.find(i => i.id === id && i.size === size);
  if (existing) existing.qty++;
  else cart.push({ id, size, qty: 1 });
  save();
  showCart();
}

function toggleFavorite(id) {
  favorites = favorites.includes(id)
    ? favorites.filter(x => x !== id)
    : [...favorites, id];
  save();
  render();
}

function openPanel(title, html) {
  $("panelTitle").textContent = title;
  $("panelBody").innerHTML = html;
  if (!$("panel").open) $("panel").showModal();
}

function changeQty(index, delta) {
  cart[index].qty += delta;
  cart = cart.filter(i => i.qty > 0);
  save();
  showCart();
}

function showCart() {
  let total = 0;
  const rows = cart.map((item, index) => {
    const p = products.find(p => p.id === item.id);
    if (!p) return "";
    total += p.price * item.qty;
    return `
      <div class="row">
        <div>
          <b>${p.name}</b><br>
          Размер ${item.size} · ${money(p.price * item.qty)}
        </div>
        <div>
          <button onclick="changeQty(${index}, -1)">−</button>
          ${item.qty}
          <button onclick="changeQty(${index}, 1)">+</button>
        </div>
      </div>`;
  }).join("");

  openPanel("Корзина", cart.length ? `
    ${rows}
    <h3>Итого: ${money(total)}</h3>
    <button class="primary" onclick="checkout()">Оформить заказ</button>
  ` : "<p>Корзина пуста.</p>");
}

function showFavorites() {
  const list = products.filter(p => favorites.includes(p.id));
  openPanel("Избранное", list.map(p => `
    <div class="row">
      <div><b>${p.name}</b><br>${money(p.price)}</div>
      <button onclick="toggleFavorite(${p.id}); showFavorites()">Удалить</button>
    </div>
  `).join("") || "<p>Избранных товаров пока нет.</p>");
}

function showProfile() {
  openPanel("Профиль клиента", `
    <form id="profileForm">
      <input id="clientName" placeholder="Ваше имя" required>
      <input id="clientPhone" type="tel" placeholder="Телефон" required>
      <button class="primary">Сохранить профиль</button>
    </form>
  `);

  $("clientName").value = profile.name || "";
  $("clientPhone").value = profile.phone || "";

  $("profileForm").onsubmit = e => {
    e.preventDefault();
    profile = {
      name: $("clientName").value.trim(),
      phone: $("clientPhone").value.trim()
    };
    save();
    $("panel").close();
  };
}

function checkout() {
  if (!cart.length) return;

  openPanel("Оформление заказа", `
    <form id="orderForm">
      <input id="orderName" placeholder="Имя" required>
      <input id="orderPhone" type="tel" placeholder="Телефон" required>
      <input id="orderAddress" placeholder="Адрес доставки" required>
      <p>Оплата при получении</p>
      <button class="primary">Подтвердить демозаказ</button>
    </form>
  `);

  $("orderName").value = profile.name || "";
  $("orderPhone").value = profile.phone || "";

  $("orderForm").onsubmit = e => {
    e.preventDefault();

    const order = {
      id: Date.now(),
      date: new Date().toISOString(),
      name: $("orderName").value.trim(),
      phone: $("orderPhone").value.trim(),
      address: $("orderAddress").value.trim(),
      items: cart.map(i => ({ ...i })),
      total: cart.reduce((sum, i) => {
        const p = products.find(p => p.id === i.id);
        return sum + (p ? p.price * i.qty : 0);
      }, 0)
    };

    const orders = read("shoe_orders", []);
    orders.push(order);
    localStorage.setItem("shoe_orders", JSON.stringify(orders));

    cart = [];
    save();
    openPanel("Заказ сохранён", `
      <p>Номер демозаказа: ${order.id}</p>
      <p>Сумма: ${money(order.total)}</p>
      <p>Заказ сохранён на этом устройстве.</p>
      <button class="primary" onclick="$('panel').close()">Готово</button>
    `);
  };
}

$("search").addEventListener("input", render);
$("category").addEventListener("change", render);
$("sort").addEventListener("change", render);
$("cartBtn").onclick = showCart;
$("favoritesBtn").onclick = showFavorites;
$("profileBtn").onclick = showProfile;
$("closeBtn").onclick = () => $("panel").close();

save();
render();