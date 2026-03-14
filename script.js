// Об'єкт з кодами клавіш керування
const KEYS = {
  LEFT: "ArrowLeft",   // Клавіша вліво
  RIGHT: "ArrowRight", // Клавіша вправо
  SPACE: "Space"       // Пробіл
};

// Основні об'єкт гри
let game = {
  running: true,   // Чи запущена гра
  ctx: null,       // Контекст canvas для малювання
  platform: null,  // Платформа (ракетка)
  ball: null,      // М'яч
  blocks: [],      // Масив блоків
  rows: 4,         // Кількість рядків блоків
  cols: 8,         // Кількість колонок блоків
  score: 0,        // Рахунок
  width: 640,      // Ширина ігрового поля
  height: 360,     // Висота ігрового поля

  // Ініціалізація гри
  init() {
    // Отримуємо 2D-контекст canvas
    this.ctx = document.getElementById("mycanvas").getContext("2d");
    // Підключаємо події клавіатури
    this.setEvents();
  },

  // Налаштування шрифту для тексту
  setTextFont() {
    this.ctx.font = "10px Arial"; // Шрифт і розмір тексту
    this.ctx.fillStyle = "#FFFFFF"; // Колір тексту
  },

  // Обробка подій клавіатури
  setEvents() {
    window.addEventListener("keydown", (e) => {
      // Якщо натиснуто пробіл — запускаємо м'яч
      if (e.code === KEYS.SPACE) {
        this.platform.fire();
      }
      // Якщо стрілки — починаємо рух платформи
      else if (e.code === KEYS.LEFT || e.code === KEYS.RIGHT) {
        this.platform.start(e.code);
      }
    });

    window.addEventListener("keyup", (e) => {
      // Зупиняємо рух платформи при відпусканні клавіші
      this.platform.stop();
    });
  },

  // Створення блоків
  create() {
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        this.blocks.push({
          width: 60,     // Ширина блоку
          height: 20,    // Висота блоку
          active: true,  // Чи активний блок
          x: 64 * col + 65, // Позиція по X
          y: 24 * row + 35, // Позиція по Y
        });
      }
    }
  },

  // Оновлення стану гри (логіка)
  update() {
    this.collideBlocks();        // Перевірка зіткнень з блоками
    this.collidePlatform();      // Перевірка зіткнення з платформою
    this.ball.collideWorldBounds();      // Відбивання м'яча від країв
    this.platform.collideWorldBounds();  // Обмеження руху платформи
    this.platform.move();        // Рух платформи
    this.ball.move();            // Рух м'яча
  },

  // Додавання очка
  addScore() {
    ++this.score;

    // Якщо всі блоки знищені — перемога
    if (this.score >= this.blocks.length) {
      game.end("Ви перемогли!");
    }
  },

  // Перевірка зіткнення м'яча з блоками
  collideBlocks() {
    for (let block of this.blocks) {
      if (block.active && this.ball.collide(block)) {
        this.ball.bumbBlock(block); // Відбиваємо м'яч
        this.addScore();            // Додаємо очко
      }
    }
  },

  // Перевірка зіткнення м'яча з платформою
  collidePlatform() {
    if (this.ball.collide(this.platform)) {
      this.ball.bumbPlatform(this.platform); // Відбиваємо м'яч від платформи
    }
  },

  // Запуск ігрового циклу
  run() {
    if (this.running) {
      window.requestAnimationFrame(() => {
        this.update(); // Оновлення логіки
        this.render(); // Малювання кадру
        this.run();    // Наступний кадр
      });
    }
  },

  // Малювання гри
  render() {
// фон
this.ctx.fillStyle = "#111"; // Темний фон
this.ctx.fillRect(0, 0, this.width, this.height); // Заливаємо весь canvas

// м'яч
this.ctx.fillStyle = "#fff"; // Білий колір м'яча
this.ctx.beginPath(); // Починаємо малювати фігуру
this.ctx.arc(
  this.ball.x + this.ball.width / 2,  // Центр м'яча по X
  this.ball.y + this.ball.height / 2, // Центр м'яча по Y
  this.ball.width / 2,                // Радіус
  0,
  Math.PI * 2                          // Повне коло
);
this.ctx.fill(); // Заповнюємо коло

// платформа
this.ctx.fillStyle = "#00aaff"; // Колір платформи
this.ctx.fillRect(
  this.platform.x,      // Позиція X
  this.platform.y,      // Позиція Y
  this.platform.width,  // Ширина
  this.platform.height  // Висота
);

// блоки
this.renderBlocks(); // Малюємо всі активні блоки

// текст (рахунок)
this.setTextFont(); // Налаштовуємо шрифт
this.ctx.fillText(`Score: ${this.score}`, 15, 20); // Виводимо рахунок
},

// ---------- МАЛЮВАННЯ БЛОКІВ ----------
renderBlocks() {
  for (let block of this.blocks) {
    if (block.active) { // Малюємо тільки активні блоки
      this.ctx.fillStyle = "#ff4444"; // Червоний колір
      this.ctx.fillRect(block.x, block.y, block.width, block.height);
    }
  }
},

// ---------- ЗАПУСК ГРИ ----------
start: function () {
  this.init();    // Ініціалізація
  this.create();  // Створення блоків
  this.run();     // Запуск ігрового циклу
},

// ---------- КІНЕЦЬ ГРИ ----------
end(message) {
  this.running = false; // Зупиняємо гру
  alert(message);       // Повідомлення гравцю
  window.location.reload(); // Перезавантаження сторінки
},

// ---------- ВИПАДКОВЕ ЧИСЛО ----------
random(min, max) {
  return Math.floor(Math.random() * (max - min + 1) + min);
},
};

// ========= М'ЯЧ ============
game.ball = {
  velocity: 2, // Швидкість м'яча
  dy: 0,       // Рух по Y
  dx: 0,       // Рух по X
  frame: 0,    // Кадр анімації
  x: 320,      // Початкова позиція X
  y: 280,      // Початкова позиція Y
  width: 20,   // Ширина
  height: 20,  // Висота

  // Запуск м'яча
  start() {
    this.dy = -this.velocity; // М'яч летить вгору
    this.dx = game.random(-this.velocity, this.velocity); // Випадковий напрямок
    this.animate(); // Запуск анімації
  },

  // Анімація м'яча
  animate() {
    if (this.timer) return; // Щоб не запускати таймер двічі
    this.timer = setInterval(() => {
      this.frame = (this.frame + 1) % 4; // Перемикання кадрів
    }, 100);
  },

  // Рух м'яча
  move() {
    if (this.dy) {
      this.y += this.dy; // Рух по вертикалі
    }
    if (this.dx) {
      this.x += this.dx; // Рух по горизонталі
    }
  },

  // Перевірка зіткнення з елементом
  collide(elem) {
    let x = this.x + this.dx;
    let y = this.y + this.dy;

    if (
      x + this.width > elem.x &&
      x < elem.x + elem.width &&
      y + this.height > elem.y &&
      y < elem.y + elem.height
    ) {
      return true; // Є зіткнення
    }
    return false;
  },

  // Удар по блоку
  bumbBlock(block) {
    this.dy *= -1;     // Міняємо напрямок по Y
    block.active = false; // Блок зникає
  },

  // Удар по платформі
  bumbPlatform(platform) {
    if (platform.dx) {
      this.x += platform.dx; // Додаємо рух платформи
    }
    if (this.dy > 0) {
      this.dy = -this.velocity; // Відбиваємо м'яч вгору
      let touchX = this.x + this.width / 2;
      this.dx = this.velocity * platform.getTouchOffset(touchX);
    }
  },

  // Зіткнення зі стінами
  collideWorldBounds() {
    let x = this.x + this.dx;
    let y = this.y + this.dy;

    let ballLeft = x;
    let ballRight = ballLeft + this.width;
    let ballTop = y;
    let ballBottom = ballTop + this.height;

    let worldLeft = 0;
    let worldRight = game.width;
    let worldTop = 0;
    let worldBottom = game.height;

    if (ballLeft < worldLeft) {
      this.x = 0;
      this.dx = this.velocity;
    }
    else if (ballRight > worldRight) {
      this.x = worldRight - this.width;
      this.dx = -this.velocity;
    }
    else if (ballTop < worldTop) {
      this.y = 0;
      this.dy = this.velocity;
    }
    else if (ballBottom > worldBottom) {
      game.end("Ви програли!");
    }
  }
};

// ================== ПЛАТФОРМА ====================
game.platform = {
  velocity: 2,    // Швидкість руху платформи
  dx: 0,          // Поточний рух по X
  x: 280,         // Початкова позиція X
  y: 300,         // Початкова позиція Y
  width: 100,     // Ширина платформи
  height: 14,     // Висота платформи
  ball: game.ball, // Посилання на м'яч (поки він на платформі)

  // Запуск м'яча
  fire() {
    if (this.ball) {
      this.ball.start(); // Починаємо рух м'яча
      this.ball = null;  // М'яч більше не "прикріплений" до платформи
    }
  },

  // Початок руху платформи
  start(direction) {
    if (direction === KEYS.LEFT) {
      this.dx = -this.velocity; // Рух вліво
    } 
    else if (direction === KEYS.RIGHT) {
      this.dx = this.velocity; // Рух вправо
    }
  },

  // Зупинка платформи
  stop() {
    this.dx = 0; // Прибираємо рух
  },

  // Рух платформи
  move() {
    if (this.dx) {
      this.x += this.dx; // Рухається платформа

      // Якщо м'яч ще на платформі — рухається разом з нею
      if (this.ball) {
        this.ball.x += this.dx;
      }
    }
  },

  // Визначення місця удару м'яча по платформі
  getTouchOffset(x) {
    let diff = this.x + this.width - x; // Різниця позицій
    let offset = this.width - diff;     // Відстань від лівого краю
    let result = (2 * offset) / this.width; // Нормалізація
    return result - 1; // Значення від -1 до 1
  },

  // Обмеження руху платформи межами екрану
  collideWorldBounds() {
    let x = this.x + this.dx;

    let ballLeft = x;
    let ballRight = ballLeft + this.width;

    let worldLeft = 0;
    let worldRight = game.width;

    // Якщо платформа виходить за межі — зупиняємо її
    if (ballLeft < worldLeft || ballRight > worldRight) {
      this.dx = 0;
    }
  },
};

// ---------- СТАРТ ГРИ ПІСЛЯ ЗАВАНТАЖЕННЯ СТОРІНКИ ----------
window.addEventListener("load", () => {
  game.start(); // Запускаємо гру
});
