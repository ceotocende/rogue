function Game() {
    // Базовые настройки игры
    this.mapWidth = 40;
    this.mapHeight = 20;
    this.tileSize = 20;
    
    // Игровое состояние
    this.map = [];           // Карта уровня
    this.rooms = [];         // Список комнат
    this.items = [];         // Предметы на карте
    this.player = null;      // Позиция игрока
    this.enemies = [];       // Список врагов
    
    // Характеристики игрока
    this.playerHealth = 100;
    this.playerMaxHealth = 100;
    this.playerAttackPower = 30;
    
    // Состояние игры
    this.gameOver = false;
    this.inCombat = false;
    this.victory = false;

    // Управление
    this.keydownHandler = null;
    
    // Типы клеток
    this.TILE_TYPES = {
        WALL: 'W',     // Стена
        FLOOR: '.',    // Пол
        PLAYER: 'P',   // Игрок
        ENEMY: 'E',    // Враг
        HEALTH: 'HP',  // Зелье здоровья
        SWORD: 'SW'    // Меч
    };
}

/**
 * Инициализация игры - создает новую карту, расставляет объекты и настраивает управление
 */
Game.prototype.init = function() {
    console.log("Игра инициализируется");
    
    this.gameOver = false;
    this.victory = false;
    this.playerAttackPower = 30;
    
    this.generateMap();
    this.renderMap();
    this.setupControls();
};

/**
 * Движение игрока с телепортацией через границы карты
 * @param {number} dx - смещение по X
 * @param {number} dy - смещение по Y
 * @returns {boolean} - успешно ли переместился игрок
 */
Game.prototype.movePlayer = function(dx, dy) {
    if (!this.player || this.gameOver) return false;
    
    var newX = this.player.x + dx;
    var newY = this.player.y + dy;
    
    // Телепортация через края карты
    if (newX < 0) newX = this.mapWidth - 1;
    else if (newX >= this.mapWidth) newX = 0;
    
    if (newY < 0) newY = this.mapHeight - 1;
    else if (newY >= this.mapHeight) newY = 0;
    
    if (this.map[newY][newX] === this.TILE_TYPES.WALL) {
        console.log("Движение невозможно: стена");
        return false;
    }
    
    console.log("Игрок перемещается с (" + this.player.x + "," + this.player.y + ") на (" + newX + "," + newY + ")");
    
    // Подбор предметов
    var steppedOnHealthPotion = false;
    var steppedOnSword = false;
    
    if (this.map[newY][newX] === this.TILE_TYPES.HEALTH) {
        steppedOnHealthPotion = true;
        this.pickUpHealthPotion(newX, newY);
    }
    
    if (this.map[newY][newX] === this.TILE_TYPES.SWORD) {
        steppedOnSword = true;
        this.pickUpSword(newX, newY);
    }
    
    // Обновление позиции на карте
    this.map[this.player.y][this.player.x] = this.TILE_TYPES.FLOOR;
    this.map[newY][newX] = this.TILE_TYPES.PLAYER;
    this.player.x = newX;
    this.player.y = newY;
    
    if (steppedOnHealthPotion) {
        console.log("Игрок подобрал зелье здоровья! Текущее здоровье: " + this.playerHealth + "/" + this.playerMaxHealth);
    }
    
    if (steppedOnSword) {
        console.log("Игрок подобрал меч! Сила атаки увеличена до: " + this.playerAttackPower);
    }
    
    return true;
};

/**
 * Подбор зелья здоровья - восстанавливает 30 HP игроку
 */
Game.prototype.pickUpHealthPotion = function(x, y) {
    console.log("Игрок подбирает зелье здоровья в позиции (" + x + "," + y + ")");
    
    var healAmount = 30;
    this.playerHealth += healAmount;
    
    if (this.playerHealth > this.playerMaxHealth) {
        this.playerHealth = this.playerMaxHealth;
    }
    
    this.removeItemAt(x, y, this.TILE_TYPES.HEALTH);
    this.showHealMessage(healAmount);
};

/**
 * Подбор меча - увеличивает силу атаки на 20 единиц
 */
Game.prototype.pickUpSword = function(x, y) {
    console.log("Игрок подбирает меч в позиции (" + x + "," + y + ")");
    
    this.playerAttackPower += 20;
    this.removeItemAt(x, y, this.TILE_TYPES.SWORD);
    this.showSwordMessage();
};

/**
 * Удаление предмета с карты после подбора
 */
Game.prototype.removeItemAt = function(x, y, itemType) {
    for (var i = 0; i < this.items.length; i++) {
        if (this.items[i].x === x && this.items[i].y === y && this.items[i].type === itemType) {
            this.items.splice(i, 1);
            console.log("Предмет " + itemType + " удален. Осталось предметов: " + this.items.length);
            return true;
        }
    }
    return false;
};

/**
 * Подсчет оставшихся зелий на карте
 */
Game.prototype.countHealthPotions = function() {
    var count = 0;
    for (var i = 0; i < this.items.length; i++) {
        if (this.items[i].type === this.TILE_TYPES.HEALTH) {
            count++;
        }
    }
    return count;
};

/**
 * Подсчет оставшихся мечей на карте
 */
Game.prototype.countSwords = function() {
    var count = 0;
    for (var i = 0; i < this.items.length; i++) {
        if (this.items[i].type === this.TILE_TYPES.SWORD) {
            count++;
        }
    }
    return count;
};

/**
 * Показ сообщения о восстановлении здоровья
 */
Game.prototype.showHealMessage = function(healAmount) {
    var healMsg = document.createElement('div');
    healMsg.style.position = 'absolute';
    healMsg.style.top = '10px';
    healMsg.style.left = '50%';
    healMsg.style.transform = 'translateX(-50%)';
    healMsg.style.backgroundColor = 'rgba(0, 255, 0, 0.7)';
    healMsg.style.color = 'white';
    healMsg.style.padding = '10px';
    healMsg.style.borderRadius = '5px';
    healMsg.style.textAlign = 'center';
    healMsg.style.zIndex = '100';
    healMsg.style.fontFamily = 'Arial, sans-serif';
    healMsg.style.fontSize = '16px';
    
    healMsg.innerHTML = 'Восстановлено ' + healAmount + ' здоровья!';
    
    var field = document.querySelector('.field');
    field.appendChild(healMsg);
    
    setTimeout(function() {
        if (healMsg.parentNode) {
            healMsg.parentNode.removeChild(healMsg);
        }
    }, 2000);
};

/**
 * Показ сообщения об усилении атаки
 */
Game.prototype.showSwordMessage = function() {
    var swordMsg = document.createElement('div');
    swordMsg.style.position = 'absolute';
    swordMsg.style.top = '50px';
    swordMsg.style.left = '50%';
    swordMsg.style.transform = 'translateX(-50%)';
    swordMsg.style.backgroundColor = 'rgba(255, 215, 0, 0.7)';
    swordMsg.style.color = 'black';
    swordMsg.style.padding = '10px';
    swordMsg.style.borderRadius = '5px';
    swordMsg.style.textAlign = 'center';
    swordMsg.style.zIndex = '100';
    swordMsg.style.fontFamily = 'Arial, sans-serif';
    swordMsg.style.fontSize = '16px';
    swordMsg.style.fontWeight = 'bold';
    
    swordMsg.innerHTML = 'Сила атаки увеличена! Текущая сила: ' + this.playerAttackPower;
    
    var field = document.querySelector('.field');
    field.appendChild(swordMsg);
    
    setTimeout(function() {
        if (swordMsg.parentNode) {
            swordMsg.parentNode.removeChild(swordMsg);
        }
    }, 2000);
};

/**
 * Поиск врага по координатам
 */
Game.prototype.findEnemyAt = function(x, y) {
    for (var i = 0; i < this.enemies.length; i++) {
        if (this.enemies[i].x === x && this.enemies[i].y === y) {
            return this.enemies[i];
        }
    }
    return null;
};

/**
 * Полный перезапуск игры
 */
Game.prototype.restartGame = function() {
    console.log("Перезапуск игры");
    this.removeControls();
    this.init();
};

/**
 * Настройка управления WASD и пробелом для атаки
 */
Game.prototype.setupControls = function() {
    console.log("Настраиваем управление");
    
    var self = this;
    
    this.keydownHandler = function(event) {
        if (self.gameOver) {
            if (event.key.toLowerCase() === 'r') {
                self.restartGame();
            }
            return;
        }
        
        var key = event.key.toLowerCase();
        var moved = false;
        var attacked = false;
        
        switch(key) {
            case 'w': moved = self.movePlayer(0, -1); break;
            case 'a': moved = self.movePlayer(-1, 0); break;
            case 's': moved = self.movePlayer(0, 1); break;
            case 'd': moved = self.movePlayer(1, 0); break;
            case ' ': attacked = self.attack(); break;
        }
        
        if (moved || attacked) {
            self.enemiesAttack();
            if (moved) self.enemiesMove();
            self.renderMap();
            self.checkGameState();
        }
    };
    
    document.addEventListener('keydown', this.keydownHandler);
};

/**
 * Удаление обработчиков управления
 */
Game.prototype.removeControls = function() {
    console.log("Удаляем обработчики управления");
    
    if (this.keydownHandler) {
        document.removeEventListener('keydown', this.keydownHandler);
        this.keydownHandler = null;
    }
};

/**
 * Проверка состояния игры - смерть игрока или победа
 */
Game.prototype.checkGameState = function() {
    if (this.playerHealth <= 0 && !this.gameOver) {
        this.playerHealth = 0;
        this.gameOver = true;
        this.victory = false;
        console.log("Игра окончена! Нажмите R для перезапуска");
        this.showGameOverMessage("ИГРА ОКОНЧЕНА");
        return;
    }
    
    if (this.enemies.length === 0 && !this.gameOver) {
        this.gameOver = true;
        this.victory = false;
        console.log("Все противники убиты! Игра окончена. Нажмите R для перезапуска");
        this.showGameOverMessage("ВСЕ ПРОТИВНИКИ УБИТЫ");
        return;
    }
};

/**
 * Показ сообщения о завершении игры
 */
Game.prototype.showGameOverMessage = function(message) {
    var gameOverMsg = document.createElement('div');
    gameOverMsg.style.position = 'absolute';
    gameOverMsg.style.top = '50%';
    gameOverMsg.style.left = '50%';
    gameOverMsg.style.transform = 'translate(-50%, -50%)';
    gameOverMsg.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
    gameOverMsg.style.color = 'white';
    gameOverMsg.style.padding = '20px';
    gameOverMsg.style.borderRadius = '10px';
    gameOverMsg.style.textAlign = 'center';
    gameOverMsg.style.zIndex = '100';
    gameOverMsg.style.fontFamily = 'Arial, sans-serif';
    gameOverMsg.style.fontSize = '24px';
    
    gameOverMsg.innerHTML = 
        '<div>' + message + '</div>' +
        '<div style="font-size: 16px; margin-top: 10px;">Нажмите R для перезапуска</div>';
    
    var field = document.querySelector('.field');
    field.appendChild(gameOverMsg);
};

/**
 * Атака врагов на игрока при соседстве
 */
Game.prototype.enemiesAttack = function() {
    if (!this.player || this.gameOver) return;
    
    console.log("Противники атакуют!");
    
    for (var i = 0; i < this.enemies.length; i++) {
        var enemy = this.enemies[i];
        
        if (this.isPlayerNear(enemy.x, enemy.y)) {
            var damage = 10;
            this.playerHealth -= damage;
            
            console.log("Противник в (" + enemy.x + "," + enemy.y + ") атаковал игрока! Здоровье: " + this.playerHealth + "/" + this.playerMaxHealth);
            
            if (this.playerHealth <= 0) {
                console.log("Игрок умер!");
                this.playerHealth = 0;
            }
        }
    }
};

/**
 * Движение врагов в случайном направлении с телепортацией
 */
Game.prototype.enemiesMove = function() {
    if (!this.player || this.gameOver || this.inCombat) {
        this.inCombat = false;
        return;
    }
    
    console.log("Противники двигаются!");
    
    for (var i = 0; i < this.enemies.length; i++) {
        var enemy = this.enemies[i];
        
        var directions = [
            {dx: 0, dy: -1},
            {dx: 1, dy: 0},
            {dx: 0, dy: 1},
            {dx: -1, dy: 0}
        ];
        
        this.shuffleArray(directions);
        
        var moved = false;
        
        for (var j = 0; j < directions.length && !moved; j++) {
            var dir = directions[j];
            var newX = enemy.x + dir.dx;
            var newY = enemy.y + dir.dy;
            
            if (newX < 0) newX = this.mapWidth - 1;
            else if (newX >= this.mapWidth) newX = 0;
            
            if (newY < 0) newY = this.mapHeight - 1;
            else if (newY >= this.mapHeight) newY = 0;
            
            if (this.canEnemyMoveTo(newX, newY)) {
                console.log("Противник перемещается с (" + enemy.x + "," + enemy.y + ") на (" + newX + "," + newY + ")");
                
                this.map[enemy.y][enemy.x] = this.TILE_TYPES.FLOOR;
                this.map[newY][newX] = this.TILE_TYPES.ENEMY;
                enemy.x = newX;
                enemy.y = newY;
                moved = true;
            }
        }
        
        if (!moved) {
            console.log("Противник в (" + enemy.x + "," + enemy.y + ") не может двигаться");
        }
    }
};

/**
 * Проверка возможности движения врага в клетку
 */
Game.prototype.canEnemyMoveTo = function(x, y) {
    if (this.map[y][x] === this.TILE_TYPES.WALL) return false;
    if (this.map[y][x] === this.TILE_TYPES.ENEMY) return false;
    if (this.map[y][x] === this.TILE_TYPES.PLAYER) return false;
    if (this.map[y][x] === this.TILE_TYPES.SWORD || this.map[y][x] === this.TILE_TYPES.HEALTH) return false;
    
    return true;
};

/**
 * Перемешивание массива направлений
 */
Game.prototype.shuffleArray = function(array) {
    for (var i = array.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var temp = array[i];
        array[i] = array[j];
        array[j] = temp;
    }
    return array;
};

/**
 * Проверка нахождения игрока в соседних клетках
 */
Game.prototype.isPlayerNear = function(x, y) {
    if (!this.player) return false;
    
    for (var dy = -1; dy <= 1; dy++) {
        for (var dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            
            var checkX = x + dx;
            var checkY = y + dy;
            
            if (checkX < 0) checkX = this.mapWidth - 1;
            else if (checkX >= this.mapWidth) checkX = 0;
            
            if (checkY < 0) checkY = this.mapHeight - 1;
            else if (checkY >= this.mapHeight) checkY = 0;
            
            if (this.map[checkY][checkX] === this.TILE_TYPES.PLAYER) {
                return true;
            }
        }
    }
    
    return false;
};

/**
 * Атака игрока по всем соседним врагам
 */
Game.prototype.attack = function() {
    if (!this.player || this.gameOver) return false;
    
    console.log("Игрок атакует с силой " + this.playerAttackPower + "!");
    var attacked = false;
    this.inCombat = true;
    
    for (var dy = -1; dy <= 1; dy++) {
        for (var dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            
            var checkX = this.player.x + dx;
            var checkY = this.player.y + dy;
            
            if (checkX < 0) checkX = this.mapWidth - 1;
            else if (checkX >= this.mapWidth) checkX = 0;
            
            if (checkY < 0) checkY = this.mapHeight - 1;
            else if (checkY >= this.mapHeight) checkY = 0;
            
            if (this.map[checkY][checkX] === this.TILE_TYPES.ENEMY) {
                var enemy = this.findEnemyAt(checkX, checkY);
                if (enemy) {
                    enemy.health -= this.playerAttackPower;
                    console.log("Противник в (" + checkX + "," + checkY + ") получил урон " + this.playerAttackPower + "! Здоровье: " + enemy.health + "/60");
                    
                    if (enemy.health <= 0) {
                        console.log("Противник уничтожен в позиции (" + checkX + "," + checkY + ")");
                        this.map[checkY][checkX] = this.TILE_TYPES.FLOOR;
                        this.removeEnemyAt(checkX, checkY);
                    }
                    
                    attacked = true;
                }
            }
        }
    }
    
    if (!attacked) {
        console.log("Атака не достигла целей - рядом нет противников");
        this.inCombat = false;
    }
    
    return attacked;
};

/**
 * Удаление убитого врага
 */
Game.prototype.removeEnemyAt = function(x, y) {
    for (var i = 0; i < this.enemies.length; i++) {
        if (this.enemies[i].x === x && this.enemies[i].y === y) {
            this.enemies.splice(i, 1);
            console.log("Противник удален из массива. Осталось противников: " + this.enemies.length);
            return;
        }
    }
};

/**
 * Генерация карты с проходами и комнатами
 */
Game.prototype.generateMap = function() {
    console.log("Генерируем карту " + this.mapWidth + "x" + this.mapHeight);
    
    var maxAttempts = 10;
    var attempts = 0;
    var validMap = false;
    
    while (!validMap && attempts < maxAttempts) {
        attempts++;
        console.log("Попытка генерации карты #" + attempts);
        
        this.map = [];
        this.rooms = [];
        this.items = [];
        this.player = null;
        this.enemies = [];
        this.playerHealth = 100;
        this.playerAttackPower = 30;
        
        // Заполнение стенами
        for (var y = 0; y < this.mapHeight; y++) {
            this.map[y] = [];
            for (var x = 0; x < this.mapWidth; x++) {
                this.map[y][x] = this.TILE_TYPES.WALL;
            }
        }
        
        this.generatePassages();
        this.generateRooms();
        this.placeItems();
        this.placePlayer();
        this.placeEnemies();
        
        if (this.isMapConnected()) {
            validMap = true;
            console.log("Карта связна и валидна");
        } else {
            console.log("Карта не связна, перегенерируем");
        }
    }
    
    if (!validMap) {
        console.log("Не удалось создать связную карту после " + maxAttempts + " попыток. Используем текущую.");
    }
    
    console.log("Карта создана с проходами и комнатами:", this.map);
};

/**
 * Проверка связности карты - все клетки пола должны быть достижимы
 */
Game.prototype.isMapConnected = function() {
    var tempMap = [];
    for (var y = 0; y < this.mapHeight; y++) {
        tempMap[y] = this.map[y].slice();
    }
    
    var startX = this.player.x;
    var startY = this.player.y;
    
    var queue = [{x: startX, y: startY}];
    var visited = {};
    visited[startY + ',' + startX] = true;
    var reachableCount = 1;
    
    var directions = [
        {dx: 0, dy: -1},
        {dx: 1, dy: 0},
        {dx: 0, dy: 1},
        {dx: -1, dy: 0}
    ];
    
    while (queue.length > 0) {
        var cell = queue.shift();
        
        for (var i = 0; i < directions.length; i++) {
            var newX = cell.x + directions[i].dx;
            var newY = cell.y + directions[i].dy;
            
            if (newX < 0) newX = this.mapWidth - 1;
            else if (newX >= this.mapWidth) newX = 0;
            
            if (newY < 0) newY = this.mapHeight - 1;
            else if (newY >= this.mapHeight) newY = 0;
            
            var key = newY + ',' + newX;
            
            if (!visited[key] && tempMap[newY][newX] !== this.TILE_TYPES.WALL) {
                visited[key] = true;
                reachableCount++;
                queue.push({x: newX, y: newY});
            }
        }
    }
    
    var totalFloorCount = 0;
    for (var y = 0; y < this.mapHeight; y++) {
        for (var x = 0; x < this.mapWidth; x++) {
            if (tempMap[y][x] !== this.TILE_TYPES.WALL) {
                totalFloorCount++;
            }
        }
    }
    
    console.log("Достижимо " + reachableCount + " из " + totalFloorCount + " клеток пола");
    return reachableCount === totalFloorCount;
};

/**
 * Создание горизонтальных и вертикальных проходов
 */
Game.prototype.generatePassages = function() {
    console.log("Создаем проходы на всю карту");
    
    this.horizontalPassages = [];
    this.verticalPassages = [];
    
    var horizontalPassageCount = this.getRandomInt(3, 5);
    for (var i = 0; i < horizontalPassageCount; i++) {
        this.createHorizontalPassage();
    }
    
    var verticalPassageCount = this.getRandomInt(3, 5);
    for (var i = 0; i < verticalPassageCount; i++) {
        this.createVerticalPassage();
    }
    
    console.log("Создано " + this.horizontalPassages.length + " горизонтальных и " + this.verticalPassages.length + " вертикальных проходов");
};

/**
 * Создание горизонтального прохода
 */
Game.prototype.createHorizontalPassage = function() {
    var maxAttempts = 50;
    var passageCreated = false;
    
    for (var attempt = 0; attempt < maxAttempts && !passageCreated; attempt++) {
        var y = this.getRandomInt(2, this.mapHeight - 3);
        
        var isValidPosition = true;
        for (var i = 0; i < this.horizontalPassages.length; i++) {
            if (Math.abs(y - this.horizontalPassages[i]) < 3) {
                isValidPosition = false;
                break;
            }
        }
        
        if (isValidPosition) {
            for (var x = 0; x < this.mapWidth; x++) {
                this.map[y][x] = this.TILE_TYPES.FLOOR;
            }
            
            this.horizontalPassages.push(y);
            console.log("Создан горизонтальный проход на строке " + y);
            passageCreated = true;
        }
    }
    
    if (!passageCreated) {
        console.log("Не удалось создать горизонтальный проход после " + maxAttempts + " попыток");
    }
};

/**
 * Создание вертикального прохода
 */
Game.prototype.createVerticalPassage = function() {
    var maxAttempts = 50;
    var passageCreated = false;
    
    for (var attempt = 0; attempt < maxAttempts && !passageCreated; attempt++) {
        var x = this.getRandomInt(2, this.mapWidth - 3);
        
        var isValidPosition = true;
        for (var i = 0; i < this.verticalPassages.length; i++) {
            if (Math.abs(x - this.verticalPassages[i]) < 3) {
                isValidPosition = false;
                break;
            }
        }
        
        if (isValidPosition) {
            for (var y = 0; y < this.mapHeight; y++) {
                this.map[y][x] = this.TILE_TYPES.FLOOR;
            }
            
            this.verticalPassages.push(x);
            console.log("Создан вертикальный проход в столбце " + x);
            passageCreated = true;
        }
    }
    
    if (!passageCreated) {
        console.log("Не удалось создать вертикальный проход после " + maxAttempts + " попыток");
    }
};

/**
 * Генерация комнат между проходами
 */
Game.prototype.generateRooms = function() {
    var roomCount = this.getRandomInt(5, 10);
    console.log("Создаем " + roomCount + " комнат между проходами");
    
    for (var i = 0; i < roomCount; i++) {
        this.createRoom();
    }
};

/**
 * Создание отдельной комнаты
 */
Game.prototype.createRoom = function() {
    var maxAttempts = 100;
    var roomCreated = false;
    
    for (var attempt = 0; attempt < maxAttempts && !roomCreated; attempt++) {
        var roomWidth = this.getRandomInt(3, 8);
        var roomHeight = this.getRandomInt(3, 8);
        
        var roomX, roomY;
        
        // Размещение между вертикальными проходами
        if (this.verticalPassages.length >= 2) {
            var passage1 = this.verticalPassages[this.getRandomInt(0, this.verticalPassages.length - 1)];
            var passage2 = this.verticalPassages[this.getRandomInt(0, this.verticalPassages.length - 1)];
            if (Math.abs(passage1 - passage2) > roomWidth + 2) {
                roomX = Math.min(passage1, passage2) + 1;
            } else {
                roomX = this.getRandomInt(1, this.mapWidth - roomWidth - 1);
            }
        } else {
            roomX = this.getRandomInt(1, this.mapWidth - roomWidth - 1);
        }
        
        // Размещение между горизонтальными проходами
        if (this.horizontalPassages.length >= 2) {
            var passage1 = this.horizontalPassages[this.getRandomInt(0, this.horizontalPassages.length - 1)];
            var passage2 = this.horizontalPassages[this.getRandomInt(0, this.horizontalPassages.length - 1)];
            if (Math.abs(passage1 - passage2) > roomHeight + 2) {
                roomY = Math.min(passage1, passage2) + 1;
            } else {
                roomY = this.getRandomInt(1, this.mapHeight - roomHeight - 1);
            }
        } else {
            roomY = this.getRandomInt(1, this.mapHeight - roomHeight - 1);
        }
        
        if (this.canPlaceRoom(roomX, roomY, roomWidth, roomHeight)) {
            for (var y = roomY; y < roomY + roomHeight; y++) {
                for (var x = roomX; x < roomX + roomWidth; x++) {
                    this.map[y][x] = this.TILE_TYPES.FLOOR;
                }
            }
            
            this.rooms.push({
                x: roomX,
                y: roomY,
                width: roomWidth,
                height: roomHeight,
                centerX: Math.floor(roomX + roomWidth / 2),
                centerY: Math.floor(roomY + roomHeight / 2)
            });
            
            roomCreated = true;
            console.log("Создана комната " + (this.rooms.length) + ": " + roomWidth + "x" + roomHeight + " в позиции (" + roomX + "," + roomY + ")");
            
            this.connectRoomToPassages(roomX, roomY, roomWidth, roomHeight);
        }
    }
    
    if (!roomCreated) {
        console.log("Не удалось создать комнату после " + maxAttempts + " попыток");
    }
};

/**
 * Соединение комнаты с ближайшими проходами
 */
Game.prototype.connectRoomToPassages = function(roomX, roomY, roomWidth, roomHeight) {
    var roomCenterX = Math.floor(roomX + roomWidth / 2);
    var roomCenterY = Math.floor(roomY + roomHeight / 2);
    
    if (this.verticalPassages.length > 0) {
        var nearestVertical = this.findNearestPassage(roomCenterX, this.verticalPassages);
        this.createCorridor(roomCenterX, roomCenterY, nearestVertical, roomCenterY);
    }
    
    if (this.horizontalPassages.length > 0) {
        var nearestHorizontal = this.findNearestPassage(roomCenterY, this.horizontalPassages);
        this.createCorridor(roomCenterX, roomCenterY, roomCenterX, nearestHorizontal);
    }
};

/**
 * Поиск ближайшего прохода к координате
 */
Game.prototype.findNearestPassage = function(coord, passages) {
    var nearest = passages[0];
    var minDistance = Math.abs(coord - nearest);
    
    for (var i = 1; i < passages.length; i++) {
        var distance = Math.abs(coord - passages[i]);
        if (distance < minDistance) {
            minDistance = distance;
            nearest = passages[i];
        }
    }
    
    return nearest;
};

/**
 * Создание коридора между двумя точками
 */
Game.prototype.createCorridor = function(fromX, fromY, toX, toY) {
    var startX = Math.min(fromX, toX);
    var endX = Math.max(fromX, toX);
    for (var x = startX; x <= endX; x++) {
        this.map[fromY][x] = this.TILE_TYPES.FLOOR;
    }
    
    var startY = Math.min(fromY, toY);
    var endY = Math.max(fromY, toY);
    for (var y = startY; y <= endY; y++) {
        this.map[y][toX] = this.TILE_TYPES.FLOOR;
    }
};

/**
 * Проверка возможности размещения комнаты
 */
Game.prototype.canPlaceRoom = function(x, y, width, height) {
    for (var checkY = y - 2; checkY < y + height + 2; checkY++) {
        for (var checkX = x - 2; checkX < x + width + 2; checkX++) {
            if (checkX < 0 || checkX >= this.mapWidth || checkY < 0 || checkY >= this.mapHeight) {
                return false;
            }
            
            if (this.map[checkY][checkX] === this.TILE_TYPES.FLOOR) {
                var isInPassage = false;
                
                for (var i = 0; i < this.horizontalPassages.length; i++) {
                    if (checkY === this.horizontalPassages[i]) {
                        isInPassage = true;
                        break;
                    }
                }
                
                for (var i = 0; i < this.verticalPassages.length; i++) {
                    if (checkX === this.verticalPassages[i]) {
                        isInPassage = true;
                        break;
                    }
                }
                
                if (!isInPassage) {
                    return false;
                }
            }
        }
    }
    
    return true;
};

/**
 * Размещение игрока на случайной свободной клетке
 */
Game.prototype.placePlayer = function() {
    console.log("Размещаем игрока на карте");
    
    var emptyCells = [];
    for (var y = 0; y < this.mapHeight; y++) {
        for (var x = 0; x < this.mapWidth; x++) {
            if (this.map[y][x] === this.TILE_TYPES.FLOOR) {
                emptyCells.push({x: x, y: y});
            }
        }
    }
    
    console.log("Найдено " + emptyCells.length + " пустых клеток для размещения игрока");
    
    if (emptyCells.length > 0) {
        var randomIndex = this.getRandomInt(0, emptyCells.length - 1);
        var cell = emptyCells[randomIndex];
        
        this.map[cell.y][cell.x] = this.TILE_TYPES.PLAYER;
        this.player = {
            x: cell.x,
            y: cell.y
        };
        
        emptyCells.splice(randomIndex, 1);
        console.log("Игрок размещен в позиции (" + cell.x + "," + cell.y + ")");
    } else {
        console.log("Не удалось разместить игрока - нет пустых клеток");
    }
};

/**
 * Размещение предметов на карте
 */
Game.prototype.placeItems = function() {
    console.log("Размещаем предметы на карте");
    
    var emptyCells = [];
    for (var y = 0; y < this.mapHeight; y++) {
        for (var x = 0; x < this.mapWidth; x++) {
            if (this.map[y][x] === this.TILE_TYPES.FLOOR) {
                emptyCells.push({x: x, y: y});
            }
        }
    }
    
    console.log("Найдено " + emptyCells.length + " пустых клеток для размещения предметов");
    
    this.placeSpecificItems(emptyCells, this.TILE_TYPES.SWORD, 2, "меч");
    this.placeSpecificItems(emptyCells, this.TILE_TYPES.HEALTH, 10, "зелье здоровья");
};

/**
 * Размещение определенного типа предметов
 */
Game.prototype.placeSpecificItems = function(emptyCells, itemType, count, itemName) {
    var placedCount = 0;
    var attempts = 0;
    var maxAttempts = 1000;
    
    while (placedCount < count && emptyCells.length > 0 && attempts < maxAttempts) {
        attempts++;
        
        var randomIndex = this.getRandomInt(0, emptyCells.length - 1);
        var cell = emptyCells[randomIndex];
        
        this.map[cell.y][cell.x] = itemType;
        this.items.push({
            x: cell.x,
            y: cell.y,
            type: itemType
        });
        
        emptyCells.splice(randomIndex, 1);
        placedCount++;
        console.log("Размещено " + itemName + " в позиции (" + cell.x + "," + cell.y + ")");
    }
    
    if (placedCount < count) {
        console.log("Не удалось разместить все " + itemName + "s. Размещено только " + placedCount + " из " + count);
    } else {
        console.log("Успешно размещено " + placedCount + " " + itemName + "s");
    }
};

/**
 * Размещение врагов на карте
 */
Game.prototype.placeEnemies = function() {
    console.log("Размещаем противников на карте");
    
    var emptyCells = [];
    for (var y = 0; y < this.mapHeight; y++) {
        for (var x = 0; x < this.mapWidth; x++) {
            if (this.map[y][x] === this.TILE_TYPES.FLOOR) {
                emptyCells.push({x: x, y: y});
            }
        }
    }
    
    console.log("Найдено " + emptyCells.length + " пустых клеток для размещения противников");
    
    var enemiesCount = 10;
    var placedCount = 0;
    var attempts = 0;
    var maxAttempts = 1000;
    
    while (placedCount < enemiesCount && emptyCells.length > 0 && attempts < maxAttempts) {
        attempts++;
        
        var randomIndex = this.getRandomInt(0, emptyCells.length - 1);
        var cell = emptyCells[randomIndex];
        
        this.map[cell.y][cell.x] = this.TILE_TYPES.ENEMY;
        this.enemies.push({
            x: cell.x,
            y: cell.y,
            health: 60,
            maxHealth: 60
        });
        
        emptyCells.splice(randomIndex, 1);
        placedCount++;
        console.log("Размещен противник в позиции (" + cell.x + "," + cell.y + ")");
    }
    
    if (placedCount < enemiesCount) {
        console.log("Не удалось разместить всех противников. Размещено только " + placedCount + " из " + enemiesCount);
    } else {
        console.log("Успешно размещено " + placedCount + " противников");
    }
};

/**
 * Генерация случайного числа в диапазоне
 */
Game.prototype.getRandomInt = function(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * Отрисовка карты с игроком, врагами и предметами
 */
Game.prototype.renderMap = function() {
    console.log("Отрисовываем карту");
    
    var field = document.querySelector('.field');
    field.innerHTML = '';
    
    for (var y = 0; y < this.mapHeight; y++) {
        for (var x = 0; x < this.mapWidth; x++) {
            var tile = document.createElement('div');
            tile.className = 'tile';
            
            tile.style.left = (x * this.tileSize) + 'px';
            tile.style.top = (y * this.tileSize) + 'px';
            
            var tileType = this.map[y][x];
            var imageUrl = 'url(images/tile-.png)';
            var cssClass = 'tile';
            
            // Определение изображения для типа клетки
            if (tileType === this.TILE_TYPES.WALL) {
                imageUrl = 'url(images/tile-W.png)';
                cssClass = 'tile tileW';
            } else if (tileType === this.TILE_TYPES.FLOOR) {
                imageUrl = 'url(images/tile-.png)';
                cssClass = 'tile';
            } else if (tileType === this.TILE_TYPES.HEALTH) {
                imageUrl = 'url(images/tile-HP.png)';
                cssClass = 'tile tileHP';
            } else if (tileType === this.TILE_TYPES.SWORD) {
                imageUrl = 'url(images/tile-SW.png)';
                cssClass = 'tile tileSW';
            } else if (tileType === this.TILE_TYPES.PLAYER) {
                imageUrl = 'url(images/tile-P.png)';
                cssClass = 'tile tileP';
                
                // Полоска здоровья игрока
                var health = document.createElement('div');
                health.className = 'health';
                var healthPercent = (this.playerHealth / this.playerMaxHealth) * 100;
                health.style.width = healthPercent + '%';
                tile.appendChild(health);
                
            } else if (tileType === this.TILE_TYPES.ENEMY) {
                imageUrl = 'url(images/tile-E.png)';
                cssClass = 'tile tileE';
                
                // Полоска здоровья врага
                var enemy = this.findEnemyAt(x, y);
                if (enemy) {
                    var enemyHealth = document.createElement('div');
                    enemyHealth.className = 'health';
                    enemyHealth.style.backgroundColor = '#ff0000';
                    var enemyHealthPercent = (enemy.health / enemy.maxHealth) * 100;
                    enemyHealth.style.width = enemyHealthPercent + '%';
                    tile.appendChild(enemyHealth);
                }
            }
            
            tile.className = cssClass;
            tile.style.backgroundImage = imageUrl;
            
            field.appendChild(tile);
        }
    }
    
    console.log("Отрисовка завершена. Создано комнат: " + this.rooms.length + 
                ", предметов: " + this.items.length + 
                ", противников: " + this.enemies.length +
                ", здоровье игрока: " + this.playerHealth + "/" + this.playerMaxHealth +
                ", сила атаки: " + this.playerAttackPower);
};