window.Physics = (function() {
    const C = window.GAME_CONFIG;

    const GRAVITY      = C.GRAVITY      ?? 0.35;
    const RESTITUTION  = C.RESTITUTION  ?? 0.25;
    const FRICTION     = C.FRICTION     ?? 0.98;
    const MAX_SPEED    = C.MAX_SPEED    ?? 12;
    const RADII        = C.RADII        ?? [22, 30, 38, 46, 56];
    const COLORS       = C.FRUIT_COLORS ?? ['#9B59B6','#E74C3C','#F39C12','#F4D03F','#27AE60'];
    const W = C.W, H = C.H;

    function update(fruits) {
        const list = fruits.map(f => ({ ...f }));

        for (const f of list) {
            f.vy += GRAVITY;
            f.vx *= FRICTION;
            f.vy *= FRICTION;

            const speed = Math.hypot(f.vx, f.vy);
            if (speed > MAX_SPEED) {
                f.vx = (f.vx / speed) * MAX_SPEED;
                f.vy = (f.vy / speed) * MAX_SPEED;
            }

            f.x += f.vx;
            f.y += f.vy;

            if (f.x - f.r < 0) {
                f.x = f.r;
                f.vx = -f.vx * RESTITUTION;
            } else if (f.x + f.r > W) {
                f.x = W - f.r;
                f.vx = -f.vx * RESTITUTION;
            }

            if (f.y + f.r > H) {
                f.y = H - f.r;
                f.vy = -f.vy * RESTITUTION;
                if (Math.abs(f.vy) < 1.2) f.vy = 0;
            }

            if (f.y - f.r < 0) {
                f.y = f.r;
                f.vy = -f.vy * RESTITUTION;
            }
        }

        for (let i = 0; i < list.length; i++) {
            for (let j = i + 1; j < list.length; j++) {
                const a = list[i], b = list[j];
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const dist = Math.hypot(dx, dy);
                const minDist = a.r + b.r;

                if (dist < minDist) {
                    const overlap = minDist - dist;
                    const angle = Math.atan2(dy, dx);
                    const cos = Math.cos(angle);
                    const sin = Math.sin(angle);

                    const massA = a.r * a.r;
                    const massB = b.r * b.r;
                    const totalMass = massA + massB;

                    a.x -= cos * overlap * (massB / totalMass);
                    a.y -= sin * overlap * (massB / totalMass);
                    b.x += cos * overlap * (massA / totalMass);
                    b.y += sin * overlap * (massA / totalMass);

                    const rvx = b.vx - a.vx;
                    const rvy = b.vy - a.vy;
                    const normalVel = rvx * cos + rvy * sin;

                    if (normalVel < 0) {
                        const impulse = -(1 + RESTITUTION) * normalVel / (1/massA + 1/massB);
                        a.vx -= (impulse / massA) * cos;
                        a.vy -= (impulse / massA) * sin;
                        b.vx += (impulse / massB) * cos;
                        b.vy += (impulse / massB) * sin;
                    }

                    if (a.x - a.r < 0) a.x = a.r;
                    if (a.x + a.r > W) a.x = W - a.r;
                    if (b.x - b.r < 0) b.x = b.r;
                    if (b.x + b.r > W) b.x = W - b.r;
                }
            }
        }

        let scoreDelta = 0;
        let merged = false;
        const removeSet = new Set();
        const newFruits = [];

        outer:
        for (let i = 0; i < list.length; i++) {
            if (removeSet.has(i)) continue;
            for (let j = i + 1; j < list.length; j++) {
                if (removeSet.has(j)) continue;
                const a = list[i], b = list[j];

                if (a.level === b.level && a.level < RADII.length - 1) {
                    const dx = b.x - a.x;
                    const dy = b.y - a.y;
                    const dist = Math.hypot(dx, dy);

                    if (dist <= a.r + b.r + 0.001) {
                        const newLevel = a.level + 1;
                        const newRadius = RADII[newLevel];

                        newFruits.push({
                            x: (a.x + b.x) / 2,
                            y: (a.y + b.y) / 2,
                            vx: (a.vx + b.vx) * 0.3,
                            vy: (a.vy + b.vy) * 0.3 - 1, 
                            r: newRadius,
                            level: newLevel,
                            color: COLORS[newLevel]
                        });

                        scoreDelta += (newLevel + 1) * 2;
                        removeSet.add(i);
                        removeSet.add(j);
                        merged = true;
                        break outer; 
                    }
                }
            }
        }

        const resultFruits = list.filter((_, idx) => !removeSet.has(idx)).concat(newFruits);

        return {
            fruits: resultFruits,
            scoreDelta,
            merged
        };
    }

    function isGameOver(fruits, dangerY = 50) {
        for (const f of fruits) {
            if (f.y - f.r < dangerY && Math.abs(f.vy) < 4) {
                return true;
            }
        }
        return false;
    }

    return { update, isGameOver };
})();
