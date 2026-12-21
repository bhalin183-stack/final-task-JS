class Weapon {
  constructor(name, attack, durability, range) {
    this.name = name;
    this.attack = attack;
    this.durability = durability;
    this.initDurability = durability;
    this.range = range;
  }

  takeDamage(damage) {
    this.durability = Math.max(0, this.durability - damage);
  }

  getDamage() {
    if (this.durability <= 0) {
      return 0;
    }

    return this.durability >= this.initDurability * 0.3 ? this.attack : this.attack / 2;
  }

  isBroken() {
    return this.durability === 0;
  }
}

class Arm extends Weapon {
  constructor() {
    super('Рука', 1, Infinity, 1);
  }
}

class Bow extends Weapon {
  constructor() {
    super('Лук', 10, 200, 3);
  }
}

class Sword extends Weapon {
  constructor() {
    super('Меч', 25, 500, 1);
  }
}

class Knife extends Weapon {
  constructor() {
    super('Нож', 5, 300, 1);
  }
}

class Staff extends Weapon {
  constructor() {
    super('Посох', 8, 300, 2);
  }
}

class LongBow extends Bow {
  constructor() {
    super();
    this.name = 'Длинный лук';
    this.attack = 15;
    this.range = 4;
  }
}

class Axe extends Sword {
  constructor() {
    super();
    this.name = 'Секира';
    this.attack = 27;
    this.durability = 800;
    this.initDurability = 800;
  }
}

class StormStaff extends Staff {
  constructor() {
    super();
    this.name = 'Посох Бури';
    this.attack = 10;
    this.range = 3;
  }
}

class Player {
  constructor(position, name) {
    this.life = 100;
    this.initLife = 100;
    this.magic = 20;
    this.initMagic = 20;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;
    this.description = 'Игрок';
    this.weapon = new Arm();
    this.position = position;
    this.name = name;
  }

  getLuck() {
    const randomNumber = Math.random() * 100;
    return (randomNumber + this.luck) / 100;
  }

  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }

    const weaponDamage = this.weapon.getDamage();
    return ((this.attack + weaponDamage) * this.getLuck()) / distance;
  }

  takeDamage(damage) {
    this.life = Math.max(0, this.life - damage);
    this.log(`${this.name} получает урон ${damage.toFixed(2)}. Осталось HP: ${this.life.toFixed(2)}`);
  }

  isDead() {
    return this.life === 0;
  }

  moveLeft(distance) {
    const step = Math.min(Math.abs(distance), this.speed);
    this.position -= step;
    this.log(`${this.name} перемещается влево на ${step}. Позиция: ${this.position}`);
  }

  moveRight(distance) {
    const step = Math.min(Math.abs(distance), this.speed);
    this.position += step;
    this.log(`${this.name} перемещается вправо на ${step}. Позиция: ${this.position}`);
  }

  move(distance) {
    if (distance < 0) {
      this.moveLeft(distance);
    } else if (distance > 0) {
      this.moveRight(distance);
    }
  }

  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }

  dodged() {
    return this.getLuck() > (100 - this.agility - this.speed * 3) / 100;
  }

  takeAttack(damage) {
    if (this.isAttackBlocked()) {
      this.log(`${this.name} блокирует удар оружием (${this.weapon.name})!`);
      this.weapon.takeDamage(damage);
      this.checkWeapon();
      return;
    }

    if (this.dodged()) {
      this.log(`${this.name} ловко уклоняется от удара!`);
      return;
    }

    this.takeDamage(damage);
  }

  checkWeapon() {
    if (!this.weapon.isBroken()) {
      return;
    }

    this.log(`Оружие ${this.weapon.name} у ${this.name} сломалось!`);

    if (this.weapon instanceof Knife) {
      this.weapon = new Arm();
    } else if (!(this.weapon instanceof Arm)) {
      this.weapon = new Knife();
    }

    this.log(`${this.name} берёт новое оружие: ${this.weapon.name}`);
  }

  tryAttack(enemy) {
    const distance = Math.abs(this.position - enemy.position);

    if (this.weapon.range < distance) {
      this.log(`${this.name} пытается атаковать ${enemy.name}, но не достаёт (дистанция ${distance}, дальность ${this.weapon.range}).`);
      return;
    }

    this.weapon.takeDamage(10 * this.getLuck());
    this.checkWeapon();

    if (distance === 0) {
      enemy.position += 1;
      const damage = this.getDamage(1) * 2;
      this.log(`${this.name} наносит сокрушительный удар в упор по ${enemy.name}! Враг отлетает на позицию ${enemy.position}.`);
      enemy.takeAttack(damage);
      return;
    }

    const damage = this.getDamage(distance);
    this.log(`${this.name} атакует ${enemy.name} с дистанции ${distance}.`);
    enemy.takeAttack(damage);
  }

  chooseEnemy(players) {
    const aliveEnemies = players.filter((player) => player !== this && !player.isDead());

    if (aliveEnemies.length === 0) {
      return null;
    }

    return aliveEnemies.reduce((minEnemy, current) => {
      return current.life < minEnemy.life ? current : minEnemy;
    });
  }

  moveToEnemy(enemy) {
    const distance = enemy.position - this.position;
    this.move(distance);
  }

  turn(players) {
    if (this.isDead()) {
      return;
    }

    const enemy = this.chooseEnemy(players);
    if (!enemy) {
      return;
    }

    this.moveToEnemy(enemy);
    this.tryAttack(enemy);
  }

  log(message) {
    console.log(message);

    if (typeof window !== 'undefined' && typeof window.appendBattleLog === 'function') {
      window.appendBattleLog(message);
    }
  }
}

class Warrior extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 120;
    this.initLife = 120;
    this.speed = 2;
    this.description = 'Воин';
    this.weapon = new Sword();
  }

  takeDamage(damage) {
    if (this.life < this.initLife * 0.5 && this.getLuck() > 0.8 && this.magic > 0) {
      const absorbed = Math.min(this.magic, damage);
      this.magic -= absorbed;
      const remainingDamage = damage - absorbed;
      this.log(`${this.name} поглощает ${absorbed.toFixed(2)} урона маной! Осталось MP: ${this.magic.toFixed(2)}`);

      if (remainingDamage > 0) {
        super.takeDamage(remainingDamage);
      }

      return;
    }

    super.takeDamage(damage);
  }
}

class Archer extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.initLife = 80;
    this.magic = 35;
    this.initMagic = 35;
    this.attack = 5;
    this.agility = 10;
    this.description = 'Лучник';
    this.weapon = new Bow();
  }

  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }

    const weaponDamage = this.weapon.getDamage();
    return ((this.attack + weaponDamage) * this.getLuck() * distance) / this.weapon.range;
  }
}

class Mage extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 70;
    this.initLife = 70;
    this.magic = 100;
    this.initMagic = 100;
    this.attack = 5;
    this.agility = 8;
    this.description = 'Маг';
    this.weapon = new Staff();
  }

  takeDamage(damage) {
    if (this.magic > this.initMagic * 0.5) {
      this.magic = Math.max(0, this.magic - 12);
      this.log(`${this.name} использует магический щит (MP: ${this.magic}) и снижает урон вдвое!`);
      super.takeDamage(damage / 2);
      return;
    }

    super.takeDamage(damage);
  }
}

class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name);
    this.life = 130;
    this.initLife = 130;
    this.attack = 15;
    this.luck = 20;
    this.description = 'Гном';
    this.weapon = new Axe();
    this.hitCount = 0;
  }

  takeDamage(damage) {
    this.hitCount += 1;
    let finalDamage = damage;

    if (this.hitCount % 6 === 0 && this.getLuck() > 0.5) {
      this.log(`${this.name} применяет стойкость гнома на 6-й удар! Урон снижен вдвое.`);
      finalDamage = damage / 2;
    }

    super.takeDamage(finalDamage);
  }
}

class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name);
    this.life = 85;
    this.initLife = 85;
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.description = 'Арбалетчик';
    this.weapon = new LongBow();
  }
}

class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.initLife = 80;
    this.magic = 120;
    this.initMagic = 120;
    this.attack = 6;
    this.luck = 12;
    this.description = 'Демиург';
    this.weapon = new StormStaff();
  }

  getDamage(distance) {
    const baseDamage = super.getDamage(distance);

    if (this.magic > 0 && this.getLuck() > 0.6) {
      return baseDamage * 1.5;
    }

    return baseDamage;
  }
}

function logRoundHeader(round) {
  const header = `--- Раунд ${round} ---`;
  console.log(header);

  if (typeof window !== 'undefined' && typeof window.appendBattleLog === 'function') {
    window.appendBattleLog(header, true);
  }
}

function play(players) {
  let round = 1;

  while (players.filter((player) => !player.isDead()).length > 1) {
    logRoundHeader(round);

    for (const player of players) {
      if (!player.isDead()) {
        player.turn(players);
      }

      if (players.filter((item) => !item.isDead()).length <= 1) {
        break;
      }
    }

    round += 1;
    if (round > 1000) {
      break;
    }
  }

  const winner = players.find((player) => !player.isDead()) || null;
  const resultMsg = winner
    ? `🏆 Победитель королевской битвы: ${winner.name} (${winner.description}) с остатком HP: ${winner.life.toFixed(2)}!`
    : 'Ничья! Все бойцы пали.';

  console.log(resultMsg);

  if (typeof window !== 'undefined' && typeof window.appendBattleLog === 'function') {
    window.appendBattleLog(resultMsg, true);
  }

  return winner;
}

