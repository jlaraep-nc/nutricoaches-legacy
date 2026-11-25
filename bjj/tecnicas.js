// Técnicas añadidas al catálogo base. Formato: [nombre, tipo, nivel, destino, [[reacción, respuesta, destino]], soloKimono]
'use strict';
const EXTRA={
'pie:neutral':[
 ['Arm drag a la espalda','transicion',1,'espalda:arriba',[['Retira el brazo y te encara','Aprovecha su paso: single leg','cien:arriba']]],
 ['Kouchi gari','derribo',2,'media:arriba',[['Saca el pie','Encadena ouchi gari al otro lado','cerrada:arriba']]],
 ['Single leg pull a guardia X','transicion',3,'abierta:abajo',[['Retira la pierna y da distancia','Levantada técnica','pie:neutral']]]],
'cerrada:abajo':[
 ['Romper postura y controlar','control',1,'cerrada:abajo',[['Se apoya en tu pecho y endereza','Controla manga o muñeca y usa las piernas para traerlo','cerrada:abajo'],['Se pone de pie','Pies a sus caderas y juega guardia abierta','abierta:abajo']]],
 ['Barrido de péndulo','barrido',2,'montada:arriba',[['Apoya la pierna libre','Cambia a armlock','fin']]],
 ['Guillotina','sumision',2,'fin',[['Saca la cabeza','Hip bump hacia el lado que libera','montada:arriba']]]],
'cerrada:arriba':[['Romper agarres y postura','control',1,'cerrada:arriba',[['Vuelve a romperte la postura','Cadera bajo los hombros y controla sus caderas','cerrada:arriba']]]],
'media:abajo':[
 ['Frame y recuperar rodilla','escape',1,'media:abajo',[['Gana el crossface','Bloquea el bíceps y vuelve a ponerte de lado','media:abajo']]],
 ['Kimura desde media','sumision',2,'fin',[['Esconde la mano','Usa el agarre para barrer','cien:arriba']]],
 ['Dogfight a rodilla','barrido',3,'cien:arriba',[['Te aplana con el whizzer','Vuelve a media y reconstruye el underhook','media:abajo']]]],
'media:arriba':[['Aplanar y ganar crossface','control',1,'media:arriba',[['Se pone de lado','Cadera pesada y recupera la cabeza','media:arriba']]],
 ['Backstep','pase',3,'cien:arriba',[['Te sigue con la cadera','Cambia de lado y toma la espalda','espalda:arriba']]]],
'abierta:abajo':[
 ['Barrido tomando los dos tobillos','barrido',1,'montada:arriba',[['Da un paso atrás','Levantada técnica','pie:neutral']]],
 ['Barrido de tomoe (balloon)','barrido',2,'montada:arriba',[['Baja la cadera','Cambia a guardia cerrada','cerrada:abajo']]],
 ['Llave recta de tobillo','sumision',2,'fin',[['Se levanta y empuja hacia delante','Suelta y sube al single leg','cien:arriba']]],
 ['Barrido desde guardia X','barrido',3,'cien:arriba',[['Se apoya con las manos','Levántate con su pierna controlada','pie:neutral']]],
 ['Berimbolo','transicion',3,'espalda:arriba',[['Se sienta para bloquear','Sube a pasar por encima','cien:arriba']]]],
'abierta:arriba':[
 ['Controlar pantalón y presionar rodillas','control',1,'abierta:arriba',[['Pone los pies en tus caderas','Retrocede, baja sus pies y vuelve a entrar','abierta:arriba']]],
 ['Pase en X','pase',2,'cien:arriba',[['Gira para reguardar','Rodilla al vientre','cien:arriba']]]],
'cien:abajo':[['Frames y respirar','control',1,'cien:abajo',[['Busca la americana','Codos pegados y vuelve a poner marcos','cien:abajo']]],
 ['Recuperar a media guardia','escape',2,'media:abajo',[['Bloquea tu rodilla','Ve a rodillas con el underhook','tortuga:abajo']]]],
'cien:arriba':[['Estabilizar con crossface','control',1,'cien:arriba',[['Mete marco en el cuello','Camina hacia la cabeza y recoge el codo','cien:arriba']]],
 ['Norte-sur a kimura','sumision',2,'fin',[['Se gira hacia ti','Sube a la espalda','espalda:arriba']]],
 ['Triángulo de brazo desde el lado','sumision',3,'fin',[['Saca el brazo','Pasa a montada','montada:arriba']]]],
'montada:abajo':[['Codos dentro y bloquear cadera','control',1,'montada:abajo',[['Sube hacia tus axilas','Puente para bajarlo y vuelve a cerrar codos','montada:abajo']]],
 ['Puente encadenado con codo-rodilla','escape',2,'media:abajo',[['Sigue tu cadera','Upa al lado contrario','cerrada:arriba']]]],
'montada:arriba':[['Mantener: cadera baja y base','control',1,'montada:arriba',[['Hace upa','Mano al lado contrario y baja la cadera','montada:arriba']]],
 ['Triángulo desde montada','sumision',3,'fin',[['Se gira','Toma la espalda','espalda:arriba']]]],
'espalda:abajo':[['Proteger el cuello a dos manos','control',1,'espalda:abajo',[['Te tira de una mano','Barbilla abajo y recupera el agarre','espalda:abajo']]]],
'espalda:arriba':[['Seatbelt y pegar el pecho','control',1,'espalda:arriba',[['Baja los hombros','Vuelve a subirlo con el gancho de abajo','espalda:arriba']]],
 ['Armlock desde la espalda','sumision',2,'fin',[['Junta las manos','Vuelve al mata león','fin']]]],
'tortuga:abajo':[['Levantarse con control de manos','escape',2,'pie:neutral',[['Te arrastra atrás','Vuelve a base y granby','abierta:abajo']]]],
'tortuga:arriba':[['Front headlock y rodear','control',1,'espalda:arriba',[['Agarra tu pierna','Sprawl y vuelve a rodear','tortuga:arriba']]],
 ['Guillotina desde front headlock','sumision',2,'fin',[['Saca la cabeza','Rodea a la espalda','espalda:arriba']]]]
};
for(const k in EXTRA){const[p,r]=k.split(':');const L=POS[p].r[r];for(const a of EXTRA[k])if(!L.some(x=>x[0]===a[0]))L.push(a)}
