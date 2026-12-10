/* Datos del viaje: fotos, días, compras y comparativa */
window.V2 = { hooks: {}, state: { cur: null, visited: { m: false, l: false } } };
V2.IMG = {"l_skyline": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/London_Skyline_from_Waterloo_Bridge,_London,_UK_-_Diliff.jpg/1920px-London_Skyline_from_Waterloo_Bridge,_London,_UK_-_Diliff.jpg", "l_westminster": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Palace_of_Westminster_from_the_dome_on_Methodist_Central_Hall.jpg/1280px-Palace_of_Westminster_from_the_dome_on_Methodist_Central_Hall.jpg", "l_towerbridge": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Tower_Bridge_at_Dawn.jpg/960px-Tower_Bridge_at_Dawn.jpg", "l_covent": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Covent_Garden_Interior_May_2006_crop.jpg/1280px-Covent_Garden_Interior_May_2006_crop.jpg", "l_stjames": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/St_James%27s_Park_Lake_%E2%80%93_East_from_the_Blue_Bridge_-_2012-10-06.jpg/1280px-St_James%27s_Park_Lake_%E2%80%93_East_from_the_Blue_Bridge_-_2012-10-06.jpg", "l_leadenhall": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Leadenhall_Market_In_London_-_Feb_2006_rotated.jpg/960px-Leadenhall_Market_In_London_-_Feb_2006_rotated.jpg", "l_borough": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/London_2018_March_IMG_0663.jpg/960px-London_2018_March_IMG_0663.jpg", "l_tea": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Afternoon_meal_in_Tiffin.jpg/960px-Afternoon_meal_in_Tiffin.jpg", "l_notting": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Colourful_houses_in_Lancaster_Road,_Notting_Hill_-_2020-07-05.jpg/1280px-Colourful_houses_in_Lancaster_Road,_Notting_Hill_-_2020-07-05.jpg", "l_pub": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/The_Volunteer,_Baker_Street,_March_2024.jpg/960px-The_Volunteer,_Baker_Street,_March_2024.jpg", "l_bigben": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Elizabeth_Tower_and_the_north_front_of_the_Palace_of_Westminster,_London.jpg/960px-Elizabeth_Tower_and_the_north_front_of_the_Palace_of_Westminster,_London.jpg", "m_koutoubia": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Koutoubia_Mosque_Sunset.jpg/1280px-Koutoubia_Mosque_Sunset.jpg", "m_koutoubia2": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Sunset_behind_Koutoubia.jpg/960px-Sunset_behind_Koutoubia.jpg", "m_fna": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Djemaa_el_Fna.jpg/1920px-Djemaa_el_Fna.jpg", "m_fna_dusk": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Jamaa_El_Fna,_Marrakesh,_Morocco,_20250124_1804_7017.jpg/1280px-Jamaa_El_Fna,_Marrakesh,_Morocco,_20250124_1804_7017.jpg", "m_bahia": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Bahia_Palace_large_court.jpg/1280px-Bahia_Palace_large_court.jpg", "m_lanterns": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Oriental_hanging_lanterns._Souk_Haddadine,_Marrakech_Medina,_Morocco.jpg/1280px-Oriental_hanging_lanterns._Souk_Haddadine,_Marrakech_Medina,_Morocco.jpg", "m_lamparas": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/L%C3%A1mparas,_Djemaa_el_Fna_--_2014_--_Marrakech,_Marruecos.jpg/960px-L%C3%A1mparas,_Djemaa_el_Fna_--_2014_--_Marrakech,_Marruecos.jpg", "m_tajines": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Tajines_in_a_pottery_shop_in_Morocco.jpg/960px-Tajines_in_a_pottery_shop_in_Morocco.jpg", "m_riad": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Large_riad_Bahia_1321.jpg/960px-Large_riad_Bahia_1321.jpg", "m_agafay": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Agafay_Desert,_Morocco,_20250125_1819_7292.jpg/1920px-Agafay_Desert,_Morocco,_20250125_1819_7292.jpg", "m_majorelle": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Le_jardin_des_majorelle_40.JPG/1280px-Le_jardin_des_majorelle_40.JPG", "m_saadian": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Maroc_Marrakech_Saadiens_Luc_Viatour_5.jpg/960px-Maroc_Marrakech_Saadiens_Luc_Viatour_5.jpg"};
V2.DAYS = {
  marrakech: { theme: '', ac: '#3446D1', hl: '#FF5B3A', bgs: ['#8EE3C8', '#FFB3CF', '#D6EAFF', '#FFE4CF'], days: [
    { d: 'Jueves', t: 'Llegar y no hacer nada', b: 'El jueves solo hay que llegar. Del resto se encarga el riad.', img: 'm_fna_dusk', tag: 'Jemaa el-Fna', pos: '40% 60%',
      p: ['Coche del riad esperando en el aeropuerto', 'Té de menta en el patio del Riad El Hara', 'Primer paseo por Bab Doukkala', 'Cena tranquila en la azotea'],
      n: 'Prohibido comprar una alfombra antes de cenar.' },
    { d: 'Viernes', t: 'La medina, con guía', b: 'El viernes, la medina con un guía en español solo para nosotros.', img: 'm_bahia', tag: 'Palacio de la Bahía', pos: '50% 50%',
      p: ['Guía en español solo para nosotros', 'Zocos y talleres de artesanos', 'Madraza Ben Youssef y Palacio de la Bahía', 'Atardecer en la plaza Jemaa el-Fna'],
      n: 'Así nadie tiene que fingir que sabe volver al riad.' },
    { d: 'Sábado', t: 'Jardines y desierto', b: 'El sábado, jardines por la mañana y desierto por la noche.', img: 'm_majorelle', tag: 'Jardín Majorelle', pos: '50% 60%',
      p: ['Jardín Majorelle y Museo Yves Saint Laurent', 'Le Jardin Secret y comida larga', 'Siesta o piscina en el riad', 'Cena en el desierto de Agafay'],
      n: 'Ese azul se llama azul Majorelle. Ya podéis presumir en casa.' },
    { d: 'Domingo', t: 'Últimas compras', b: 'El domingo, últimas compras y vuelta a casa.', img: 'm_lanterns', tag: 'Zoco Haddadine', pos: '50% 40%',
      p: ['Mañana libre en los zocos', 'Comida sin reloj', 'Al aeropuerto en doce minutos', 'Antes: hacer la maleta. Límite, 23 kg'],
      n: 'El domingo se descubre cuánto pesa un tajín.' }
  ] },
  londres: { theme: 'lon', ac: '#E8352B', hl: '#E8352B', bgs: ['#FFD84D', '#8EE3C8', '#FFB3CF', '#D6EAFF'], days: [
    { d: 'Jueves', t: 'Maletas fuera y a pasear', b: 'El jueves soltamos las maletas y a pasear.', img: 'l_covent', tag: 'Covent Garden', pos: '50% 50%',
      p: ['Hotel en pleno Piccadilly Circus', 'Soho y Piccadilly, a la puerta', 'Leicester Square y Covent Garden', 'Cena en un sitio con encanto'],
      n: 'El hotel no tiene ventanas. Es a propósito: se duerme como en una cueva de lujo.' },
    { d: 'Viernes', t: 'Palacio, parque y Harrods', b: 'El viernes, el Londres de las postales.', img: 'l_bigben', tag: 'Westminster', pos: '50% 8%',
      p: ['Buckingham Palace', 'Green Park y Hyde Park', 'Harrods, para comer o merendar', 'Westminster y el Big Ben iluminados'],
      n: 'En Harrods se mira gratis. Lo demás, ya tal.' },
    { d: 'Sábado', t: 'Museo, barrio y jazz', b: 'El sábado, museo, barrio con encanto y noche de jazz.', img: 'l_notting', tag: 'Notting Hill', pos: '50% 50%',
      p: ['British Museum, a un paseo del hotel', 'Camden o Notting Hill: se elige allí', 'Noche de jazz en Ronnie Scott’s'],
      n: 'Tranquila, mamá: en el jazz el único idioma es el saxo.' },
    { d: 'Domingo', t: 'Último té y a casa', b: 'El domingo, sin prisas hasta el final.', img: 'l_tea', tag: 'Afternoon tea', pos: '50% 55%',
      p: ['Desayuno rico', 'Regent Street, Carnaby y Chinatown', 'Vuelta a casa con buen sabor de boca', 'Antes: hacer la maleta. Límite, 23 kg'],
      n: 'Hueco libre en la maleta = hueco para galletas.' }
  ] }
};
V2.GOODS = {
  marrakech: { over: 'Sobrepeso: alguien vuela con un tajín en el regazo.',
    items: [['Alfombra', 9, '#FF7FAE'], ['Tajín', 5, '#FFD84D'], ['Lámpara', 4, '#FFD84D'], ['Puf de cuero', 3, '#C9B6FF'], ['Tetera', 2, '#8EE3C8'], ['Cesta', 2, '#FFDCC4'], ['Babuchas', 1, '#A9D4FF'], ['Especias', 1, '#FF5B3A']] },
  londres: { over: 'Sobrepeso: las galletas viajan en el bolso de mamá.',
    items: [['Libros viejos', 7, '#C9B6FF'], ['Juego de té', 5, '#8EE3C8'], ['Capricho de Harrods', 4, '#FFD84D'], ['Gabardina', 3, '#FFDCC4'], ['Galletas', 3, '#FFB3CF'], ['Mermelada', 2, '#FF5B3A'], ['Oso de peluche', 2, '#A9D4FF'], ['Paraguas', 1, '#fff']] }
};
V2.ROWS = [['Sol y buen tiempo', 5, 2], ['Té (menta o pastas)', 5, 5], ['Arte del regateo', 5, 1], ['Paraguas recomendado', 0, 4], ['Camellos a la vista', 4, 0], ['Guardias que no se ríen', 0, 5], ['Ventanas en la habitación', 5, 0], ['Ganas de ir', 5, 5]];
V2.DEST = {
  marrakech: { name: 'Marrakech', sky: 'linear-gradient(180deg,#FF9F5E 0%,#FFE0C2 100%)', silc: 'rgba(150,60,30,.55)', gr: '#E9A27C', sil: '#sil-marrakech', msg: 'Id buscando las gafas de sol. El camello ya está avisado.' },
  londres: { name: 'Londres', sky: 'linear-gradient(180deg,#8FC2FF 0%,#D9ECFF 100%)', silc: 'rgba(30,43,120,.6)', gr: '#B9CDE6', sil: '#sil-london', msg: 'Id buscando el paraguas. El guardia sigue sin reírse.' }
};
V2.GAME = { marrakech: { 1: ['hag', 'm3'], 2: ['desertW', 'm4'], 3: ['packM', 'm5'] }, londres: { 1: ['guardCard', 'l3'], 2: ['jazzW', 'l4'], 3: ['packL', 'l5'] } };
