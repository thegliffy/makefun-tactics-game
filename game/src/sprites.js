// Hand-drawn vector fighters, one small function per kind. Bright fills, dark outlines,
// all fit inside a 76 px tile with a soft shadow under the feet.
var TB = window.TB || (window.TB = {});
(function (TB) {
  'use strict';

  var INK = '#2b2318';

  function outline(ctx) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
  }

  function shadow(ctx, cx, cy, r) {
    ctx.fillStyle = 'rgba(43,35,24,0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 20, r, r * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function head(ctx, cx, cy, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx);
    ctx.stroke();
  }

  function eyes(ctx, cx, cy, dx) {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx - dx, cy, 1.6, 0, Math.PI * 2);
    ctx.arc(cx + dx, cy, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function sword(ctx, x, y) {
    ctx.strokeStyle = '#9aa4ae';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y + 10);
    ctx.lineTo(x + 4, y - 16);
    ctx.stroke();
    ctx.strokeStyle = '#c9922f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 6);
    ctx.lineTo(x + 6, y + 8);
    ctx.stroke();
  }

  function shield(ctx, x, y, face) {
    ctx.fillStyle = '#d8dee6';
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 10);
    ctx.lineTo(x + 8, y - 10);
    ctx.lineTo(x + 8, y + 4);
    ctx.lineTo(x, y + 12);
    ctx.lineTo(x - 8, y + 4);
    ctx.closePath();
    ctx.fill();
    outline(ctx);
    ctx.stroke();
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.moveTo(x, y - 6);
    ctx.lineTo(x + 5, y + 2);
    ctx.lineTo(x, y + 7);
    ctx.lineTo(x - 5, y + 2);
    ctx.closePath();
    ctx.fill();
  }

  function drawKnight(ctx, cx, cy) {
    shadow(ctx, cx, cy, 16);
    ctx.fillStyle = '#2f7fd1'; // armour torso
    ctx.beginPath();
    ctx.moveTo(cx - 11, cy + 18);
    ctx.quadraticCurveTo(cx - 13, cy - 6, cx, cy - 8);
    ctx.quadraticCurveTo(cx + 13, cy - 6, cx + 11, cy + 18);
    ctx.closePath();
    ctx.fill();
    outline(ctx);
    ctx.stroke();
    head(ctx, cx, cy - 14, 9, '#8fc1ea'); // helm
    ctx.fillStyle = '#d94f3d'; // plume
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy - 23);
    ctx.quadraticCurveTo(cx + 6, cy - 30, cx + 10, cy - 22);
    ctx.quadraticCurveTo(cx + 4, cy - 24, cx - 2, cy - 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillRect(cx - 5, cy - 15, 10, 3); // visor slit
    sword(ctx, cx + 15, cy - 2);
    shield(ctx, cx - 15, cy + 2, '#d94f3d');
  }

  function drawArcher(ctx, cx, cy) {
    shadow(ctx, cx, cy, 15);
    ctx.fillStyle = '#3f9e4f'; // tunic
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy + 18);
    ctx.quadraticCurveTo(cx - 11, cy - 4, cx, cy - 7);
    ctx.quadraticCurveTo(cx + 11, cy - 4, cx + 9, cy + 18);
    ctx.closePath();
    ctx.fill();
    outline(ctx);
    ctx.stroke();
    ctx.strokeStyle = '#7a4a21'; // bow
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx - 14, cy + 2, 14, -Math.PI * 0.62, Math.PI * 0.62);
    ctx.stroke();
    ctx.strokeStyle = '#efe6cf';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy - 10);
    ctx.lineTo(cx - 20, cy + 14);
    ctx.stroke();
    head(ctx, cx, cy - 13, 8, '#e8b98a');
    ctx.fillStyle = '#2e7d3c'; // hood
    ctx.beginPath();
    ctx.arc(cx, cy - 15, 9, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    eyes(ctx, cx, cy - 12, 3);
  }

  function drawMage(ctx, cx, cy) {
    shadow(ctx, cx, cy, 15);
    ctx.fillStyle = '#8e5bc0'; // robe
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy + 18);
    ctx.quadraticCurveTo(cx - 6, cy - 6, cx, cy - 7);
    ctx.quadraticCurveTo(cx + 6, cy - 6, cx + 13, cy + 18);
    ctx.closePath();
    ctx.fill();
    outline(ctx);
    ctx.stroke();
    head(ctx, cx, cy - 12, 8, '#e8b98a');
    ctx.fillStyle = '#6a3fa0'; // pointed hat
    ctx.beginPath();
    ctx.moveTo(cx - 11, cy - 16);
    ctx.lineTo(cx + 11, cy - 16);
    ctx.lineTo(cx + 2, cy - 34);
    ctx.closePath();
    ctx.fill();
    outline(ctx);
    ctx.stroke();
    ctx.fillStyle = '#5ad1ff'; // staff orb
    ctx.beginPath();
    ctx.arc(cx + 14, cy - 14, 4.5, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx);
    ctx.stroke();
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + 14, cy - 9);
    ctx.lineTo(cx + 12, cy + 18);
    ctx.stroke();
    eyes(ctx, cx, cy - 11, 3);
  }

  function drawCleric(ctx, cx, cy) {
    shadow(ctx, cx, cy, 15);
    ctx.fillStyle = '#f7f3e6'; // white robes
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy + 18);
    ctx.quadraticCurveTo(cx - 6, cy - 6, cx, cy - 7);
    ctx.quadraticCurveTo(cx + 6, cy - 6, cx + 13, cy + 18);
    ctx.closePath();
    ctx.fill();
    outline(ctx);
    ctx.stroke();
    ctx.fillStyle = '#c9922f'; // gold stole
    ctx.fillRect(cx - 4, cy - 6, 3, 22);
    ctx.fillRect(cx + 1, cy - 6, 3, 22);
    head(ctx, cx, cy - 12, 8, '#e8b98a');
    ctx.strokeStyle = '#f2c74e'; // halo
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 22, 8, 2.6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#c9922f'; // sun staff
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + 14, cy + 18);
    ctx.lineTo(cx + 14, cy - 12);
    ctx.stroke();
    ctx.fillStyle = '#f2c74e';
    ctx.beginPath();
    ctx.arc(cx + 14, cy - 15, 4, 0, Math.PI * 2);
    ctx.fill();
    eyes(ctx, cx, cy - 11, 3);
  }

  function drawBrute(ctx, cx, cy) {
    shadow(ctx, cx, cy, 16);
    ctx.fillStyle = '#58a05c'; // goblin body
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy + 18);
    ctx.quadraticCurveTo(cx - 15, cy - 8, cx, cy - 9);
    ctx.quadraticCurveTo(cx + 15, cy - 8, cx + 13, cy + 18);
    ctx.closePath();
    ctx.fill();
    outline(ctx);
    ctx.stroke();
    ctx.fillStyle = '#c0392b'; // loincloth
    ctx.fillRect(cx - 8, cy + 8, 16, 8);
    head(ctx, cx, cy - 14, 9, '#6fbb72');
    ctx.fillStyle = '#eef4e0'; // tusks
    ctx.fillRect(cx - 6, cy - 10, 3, 5);
    ctx.fillRect(cx + 3, cy - 10, 3, 5);
    ctx.strokeStyle = '#7a4a21'; // club
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx + 13, cy + 8);
    ctx.lineTo(cx + 20, cy - 14);
    ctx.stroke();
    eyes(ctx, cx, cy - 15, 3.4);
  }

  function drawSlinger(ctx, cx, cy) {
    shadow(ctx, cx, cy, 13);
    ctx.fillStyle = '#4e9457';
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy + 18);
    ctx.quadraticCurveTo(cx - 11, cy - 2, cx, cy - 5);
    ctx.quadraticCurveTo(cx + 11, cy - 2, cx + 9, cy + 18);
    ctx.closePath();
    ctx.fill();
    outline(ctx);
    ctx.stroke();
    head(ctx, cx, cy - 10, 7.5, '#7cc481');
    ctx.strokeStyle = '#8a5a2b'; // sling cord
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + 9, cy - 2);
    ctx.quadraticCurveTo(cx + 20, cy - 12, cx + 14, cy - 20);
    ctx.stroke();
    ctx.fillStyle = '#8d99a6'; // stone
    ctx.beginPath();
    ctx.arc(cx + 14, cy - 20, 3, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx);
    ctx.stroke();
    eyes(ctx, cx, cy - 10, 2.8);
  }

  function drawWolf(ctx, cx, cy) {
    shadow(ctx, cx, cy, 18);
    ctx.fillStyle = '#8d99a6'; // body
    ctx.beginPath();
    ctx.ellipse(cx, cy + 6, 17, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx);
    ctx.stroke();
    ctx.fillStyle = '#6b7684'; // back fur
    ctx.beginPath();
    ctx.ellipse(cx - 2, cy + 2, 12, 4.6, -0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8d99a6'; // head
    ctx.beginPath();
    ctx.arc(cx + 14, cy - 3, 8, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx);
    ctx.stroke();
    ctx.beginPath(); // ears
    ctx.moveTo(cx + 9, cy - 9);
    ctx.lineTo(cx + 12, cy - 17);
    ctx.lineTo(cx + 15, cy - 9);
    ctx.moveTo(cx + 15, cy - 9);
    ctx.lineTo(cx + 18, cy - 16);
    ctx.lineTo(cx + 20, cy - 8);
    ctx.fill();
    ctx.fillStyle = INK; // eye + snout
    ctx.beginPath();
    ctx.arc(cx + 16, cy - 4, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5c6672'; // tail
    ctx.beginPath();
    ctx.ellipse(cx - 18, cy + 1, 6, 3, 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawWarlord(ctx, cx, cy) {
    shadow(ctx, cx, cy, 18);
    ctx.fillStyle = '#d97b2f'; // big hobgoblin
    ctx.beginPath();
    ctx.moveTo(cx - 15, cy + 18);
    ctx.quadraticCurveTo(cx - 18, cy - 8, cx, cy - 10);
    ctx.quadraticCurveTo(cx + 18, cy - 8, cx + 15, cy + 18);
    ctx.closePath();
    ctx.fill();
    outline(ctx);
    ctx.stroke();
    ctx.fillStyle = '#7c3b12'; // belt
    ctx.fillRect(cx - 12, cy + 8, 24, 5);
    head(ctx, cx, cy - 16, 10, '#e08a3c');
    ctx.fillStyle = '#efe6cf'; // horned helm
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 21);
    ctx.quadraticCurveTo(cx - 18, cy - 30, cx - 10, cy - 30);
    ctx.lineTo(cx - 7, cy - 24);
    ctx.moveTo(cx + 12, cy - 21);
    ctx.quadraticCurveTo(cx + 18, cy - 30, cx + 10, cy - 30);
    ctx.lineTo(cx + 7, cy - 24);
    ctx.fill();
    ctx.fillStyle = '#b3541e';
    ctx.beginPath();
    ctx.arc(cx, cy - 22, 8, Math.PI, 0);
    ctx.fill();
    outline(ctx);
    ctx.stroke();
    sword(ctx, cx + 18, cy - 2); // one raised axe reads like the sword stroke
    eyes(ctx, cx, cy - 16, 3.6);
  }

  var DRAW = {
    knight: drawKnight, archer: drawArcher, mage: drawMage, cleric: drawCleric,
    brute: drawBrute, slinger: drawSlinger, wolf: drawWolf, warlord: drawWarlord
  };

  function draw(ctx, kind, cx, cy) {
    (DRAW[kind] || drawBrute)(ctx, cx, cy);
  }

  TB.Sprites = { draw: draw };
})(TB);
