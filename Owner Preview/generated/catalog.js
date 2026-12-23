import {families} from '../lettering.js';
// Traced from the reference photos in 'PadForShape Reference' (AP1-3, DR1-3, IceLandic, Jump); front (withers) on the left.
// Each path starts at the front-top corner and runs along the top (spine) edge to point topEnd, the back-top corner.
export const shapes = {
  'AP 1': {topEnd:36, d:'M113.0 39.8 L119.8 36.0 L127.6 36.8 L135.1 39.4 L142.7 41.4 L150.4 43.4 L157.9 45.8 L165.4 48.4 L172.9 50.9 L180.4 53.4 L187.8 56.1 L195.3 58.6 L202.8 61.0 L210.4 63.2 L218.2 64.8 L226.0 65.6 L233.9 66.0 L241.8 66.0 L249.7 65.8 L257.6 65.3 L265.5 64.6 L273.4 63.7 L281.2 62.6 L289.0 61.4 L296.8 60.1 L304.6 58.8 L312.4 57.5 L320.2 56.1 L328.0 54.9 L335.8 53.6 L343.6 52.4 L351.4 51.3 L359.3 50.7 L367.2 50.5 L375.1 50.2 L383.0 49.6 L390.7 50.9 L395.1 57.2 L396.6 64.9 L397.5 72.8 L398.2 80.6 L399.0 88.5 L399.8 96.4 L400.6 104.2 L401.2 112.1 L401.9 120.0 L402.6 127.9 L403.5 135.7 L404.3 143.6 L405.1 151.5 L405.9 159.3 L406.5 167.2 L407.1 175.1 L407.6 183.0 L408.2 190.9 L408.7 198.8 L409.3 206.6 L410.0 214.5 L410.6 222.4 L411.1 230.3 L411.5 238.2 L411.8 246.1 L412.0 254.0 L411.8 261.9 L410.9 269.7 L409.3 277.5 L406.7 285.0 L403.1 292.0 L398.5 298.4 L393.0 304.0 L386.7 308.8 L379.8 312.7 L372.5 315.7 L364.9 318.0 L357.2 319.5 L349.4 320.6 L341.5 321.2 L333.6 321.7 L325.7 322.1 L317.8 322.2 L309.9 322.2 L302.0 322.1 L294.1 322.2 L286.2 322.5 L278.3 322.8 L270.4 323.3 L262.5 324.0 L254.7 325.0 L246.9 326.4 L239.2 328.2 L231.6 330.4 L224.1 332.9 L216.6 335.4 L209.1 337.9 L201.6 340.4 L194.0 342.8 L186.4 344.8 L178.7 346.5 L170.9 347.8 L163.0 348.6 L155.1 348.8 L147.2 348.4 L139.4 347.4 L131.7 345.5 L124.2 342.9 L117.0 339.7 L110.1 336.0 L103.3 331.8 L96.9 327.3 L90.7 322.3 L84.8 317.1 L79.0 311.7 L73.4 306.1 L67.9 300.4 L62.7 294.4 L57.8 288.3 L53.1 281.9 L48.8 275.3 L44.9 268.4 L41.5 261.3 L38.6 253.9 L36.2 246.4 L34.5 238.7 L33.3 230.8 L32.5 223.0 L32.1 215.1 L32.0 207.2 L32.3 199.3 L32.9 191.4 L33.7 183.5 L34.8 175.7 L36.4 168.0 L38.5 160.4 L41.2 152.9 L44.4 145.7 L47.9 138.6 L51.6 131.6 L55.3 124.6 L59.2 117.7 L63.3 111.0 L67.4 104.2 L71.5 97.5 L75.7 90.8 L80.2 84.2 L84.7 77.8 L89.5 71.5 L94.1 65.1 L98.6 58.5 L103.0 52.0 L107.7 45.6Z'},
  'AP 2': {topEnd:41, d:'M71.1 41.8 L77.1 36.5 L85.1 36.0 L93.2 37.2 L101.2 38.8 L109.1 40.7 L117.0 42.9 L124.8 45.2 L132.6 47.5 L140.5 49.8 L148.3 52.1 L156.1 54.4 L164.0 56.6 L171.9 58.6 L179.9 60.2 L187.9 61.5 L196.0 62.3 L204.2 62.8 L212.3 63.1 L220.5 63.1 L228.6 62.9 L236.8 62.6 L244.9 62.3 L253.1 61.8 L261.2 61.2 L269.3 60.5 L277.4 59.7 L285.6 59.2 L293.7 58.5 L301.8 57.6 L309.9 56.6 L318.0 55.5 L326.1 54.4 L334.1 53.2 L342.2 52.2 L350.3 51.0 L358.4 49.8 L366.4 48.8 L374.6 48.3 L382.7 48.2 L390.9 47.8 L399.0 48.4 L404.5 54.0 L406.4 61.9 L407.4 70.0 L408.2 78.2 L408.8 86.3 L409.2 94.4 L409.4 102.6 L409.8 110.7 L410.2 118.9 L410.4 127.0 L410.5 135.2 L410.7 143.3 L410.8 151.5 L410.8 159.6 L410.9 167.8 L411.1 176.0 L411.3 184.1 L411.4 192.3 L411.6 200.4 L411.8 208.6 L411.9 216.7 L412.0 224.9 L412.0 233.0 L411.9 241.2 L411.6 249.3 L411.3 257.5 L410.7 265.6 L409.8 273.7 L408.6 281.8 L406.9 289.8 L404.3 297.5 L400.6 304.7 L395.8 311.3 L390.0 317.0 L383.3 321.7 L376.0 325.3 L368.3 327.9 L360.3 329.6 L352.3 330.8 L344.1 331.6 L336.0 332.1 L327.9 332.4 L319.7 332.6 L311.5 332.6 L303.4 332.6 L295.2 332.6 L287.1 332.6 L278.9 332.5 L270.8 332.4 L262.6 332.4 L254.5 332.5 L246.3 332.5 L238.2 332.4 L230.0 332.5 L221.8 332.4 L213.7 332.4 L205.5 332.3 L197.4 332.0 L189.2 331.6 L181.1 331.2 L172.9 331.1 L164.8 330.9 L156.6 330.5 L148.5 330.0 L140.4 329.4 L132.2 328.8 L124.1 328.1 L116.0 327.2 L107.9 325.9 L100.0 324.1 L92.2 321.6 L84.7 318.5 L77.5 314.6 L70.7 310.1 L64.3 305.1 L58.4 299.4 L53.0 293.3 L48.3 286.7 L44.2 279.6 L40.7 272.3 L37.8 264.6 L35.6 256.8 L34.0 248.8 L33.0 240.7 L32.3 232.6 L32.1 224.4 L32.0 216.3 L32.2 208.1 L32.7 200.0 L33.5 191.9 L34.5 183.8 L35.7 175.7 L37.2 167.7 L38.8 159.7 L40.5 151.7 L42.2 143.8 L44.1 135.8 L46.2 127.9 L48.3 120.1 L50.4 112.2 L52.5 104.3 L54.8 96.5 L57.0 88.6 L59.2 80.8 L61.3 72.9 L63.5 65.0 L65.8 57.2 L68.0 49.4Z'},
  'AP 3': {topEnd:39, d:'M108.9 40.0 L115.4 36.2 L123.0 36.0 L130.5 37.3 L138.1 38.7 L145.6 40.1 L153.0 41.9 L160.4 43.9 L167.7 46.1 L175.0 48.5 L182.2 51.0 L189.4 53.5 L196.7 55.8 L204.2 57.7 L211.7 59.1 L219.2 60.3 L226.8 61.0 L234.5 61.1 L242.1 60.8 L249.8 60.3 L257.4 59.6 L265.0 58.7 L272.5 57.7 L280.1 56.5 L287.7 55.4 L295.2 54.3 L302.8 53.1 L310.3 51.9 L317.9 50.6 L325.4 49.4 L333.0 48.1 L340.5 46.9 L348.1 45.7 L355.6 44.5 L363.2 43.5 L370.8 42.8 L378.5 42.5 L386.1 42.1 L393.7 42.7 L399.1 47.7 L400.6 55.1 L401.2 62.8 L401.8 70.4 L402.5 78.0 L403.0 85.6 L403.6 93.2 L404.3 100.9 L404.9 108.5 L405.6 116.1 L406.4 123.7 L407.2 131.3 L407.8 138.9 L408.4 146.6 L409.0 154.2 L409.5 161.8 L410.0 169.5 L410.4 177.1 L410.9 184.7 L411.4 192.4 L411.7 200.0 L411.9 207.6 L412.0 215.3 L412.0 222.9 L411.8 230.6 L411.5 238.2 L411.0 245.9 L410.3 253.5 L408.9 261.0 L406.9 268.4 L403.8 275.4 L399.7 281.8 L394.5 287.4 L388.4 292.0 L381.7 295.7 L374.6 298.4 L367.2 300.3 L359.6 301.6 L352.0 302.2 L344.4 302.7 L336.7 302.9 L329.1 303.1 L321.4 303.1 L313.8 303.1 L306.1 303.3 L298.5 303.4 L290.8 303.4 L283.2 303.6 L275.6 303.8 L267.9 304.1 L260.3 304.4 L252.7 305.2 L245.1 306.4 L237.5 306.3 L229.9 305.7 L222.2 305.8 L214.6 306.2 L206.9 306.5 L199.3 306.7 L191.6 306.9 L184.0 306.9 L176.3 306.8 L168.7 306.6 L161.1 306.3 L153.4 305.8 L145.8 305.1 L138.2 304.3 L130.6 303.2 L123.1 301.9 L115.7 299.9 L108.5 297.5 L101.3 294.9 L94.2 292.0 L87.3 288.7 L80.6 285.0 L74.2 280.8 L68.1 276.2 L62.3 271.2 L56.9 265.8 L52.0 259.9 L47.6 253.7 L43.7 247.1 L40.4 240.2 L37.6 233.1 L35.4 225.8 L33.7 218.3 L32.5 210.8 L32.0 203.2 L32.0 195.5 L32.6 187.9 L33.5 180.3 L35.0 172.8 L36.9 165.4 L39.2 158.1 L41.9 150.9 L45.0 143.9 L48.2 137.0 L51.6 130.2 L55.1 123.3 L58.6 116.5 L62.2 109.8 L65.9 103.1 L69.7 96.4 L73.6 89.9 L77.7 83.5 L82.0 77.1 L86.3 70.8 L90.6 64.4 L94.9 58.2 L99.3 51.9 L103.8 45.7Z'},
  'Dressage 1': {topEnd:40, d:'M57.2 41.9 L63.7 36.0 L72.4 36.7 L80.9 39.4 L89.5 41.7 L98.1 44.0 L106.7 46.5 L115.2 49.3 L123.7 52.1 L132.2 54.6 L140.9 56.9 L149.5 59.3 L158.2 61.2 L167.0 62.5 L175.9 63.6 L184.7 64.6 L193.7 65.1 L202.6 65.5 L211.5 65.8 L220.4 65.9 L229.3 65.5 L238.2 65.1 L247.1 64.5 L256.0 63.7 L264.9 63.0 L273.8 62.4 L282.7 61.8 L291.6 61.1 L300.6 60.6 L309.5 60.0 L318.4 59.3 L327.3 58.8 L336.2 58.3 L345.1 57.8 L354.0 57.3 L362.9 57.0 L371.8 57.0 L380.8 57.5 L389.6 58.3 L398.5 58.9 L406.1 63.1 L407.5 71.8 L407.1 80.7 L406.6 89.6 L406.1 98.5 L405.9 107.4 L405.8 116.4 L405.8 125.3 L406.0 134.2 L406.2 143.1 L406.4 152.1 L406.6 161.0 L406.8 169.9 L407.1 178.8 L407.5 187.8 L407.9 196.7 L408.3 205.6 L408.5 214.5 L408.8 223.4 L409.1 232.3 L409.4 241.3 L409.6 250.2 L409.9 259.1 L410.3 268.0 L410.6 276.9 L411.1 285.9 L411.5 294.8 L411.9 303.7 L412.0 312.6 L411.7 321.5 L410.6 330.4 L408.3 339.0 L404.9 347.2 L400.2 354.9 L394.4 361.6 L387.4 367.1 L379.8 371.8 L371.7 375.5 L363.2 378.2 L354.4 380.0 L345.6 381.2 L336.7 381.8 L327.8 382.2 L318.9 382.6 L309.9 382.9 L301.0 383.0 L292.1 383.2 L283.2 383.3 L274.2 383.4 L265.3 383.6 L256.4 384.0 L247.5 384.3 L238.6 384.7 L229.6 385.0 L220.7 385.1 L211.8 385.1 L202.9 385.1 L193.9 385.0 L185.0 385.0 L176.1 385.0 L167.2 385.0 L158.2 384.9 L149.3 384.7 L140.4 384.4 L131.5 384.2 L122.6 384.0 L113.6 383.6 L104.8 382.8 L95.9 381.4 L87.3 379.3 L78.8 376.4 L70.8 372.6 L63.1 367.9 L56.2 362.4 L50.1 355.9 L45.0 348.6 L40.9 340.6 L37.6 332.3 L35.3 323.7 L33.8 314.9 L32.8 306.0 L32.3 297.1 L32.1 288.2 L32.0 279.3 L32.0 270.4 L32.2 261.4 L32.4 252.5 L32.5 243.6 L32.7 234.7 L32.9 225.7 L33.1 216.8 L33.3 207.9 L33.5 199.0 L33.6 190.1 L33.8 181.1 L33.9 172.2 L34.1 163.3 L34.4 154.4 L34.7 145.4 L35.2 136.5 L35.6 127.6 L36.1 118.7 L36.7 109.8 L37.8 100.9 L39.2 92.1 L41.1 83.4 L43.5 74.8 L46.5 66.4 L49.8 58.1 L53.2 49.9Z'},
  'Dressage 2': {topEnd:38, d:'M70.0 41.4 L76.7 36.0 L85.3 36.6 L93.5 39.6 L101.6 42.9 L109.8 46.0 L117.9 49.2 L126.0 52.6 L134.3 55.5 L142.7 58.1 L151.0 60.7 L159.4 63.0 L168.0 64.9 L176.6 66.3 L185.3 67.4 L194.1 68.0 L202.8 68.2 L211.6 68.2 L220.3 68.1 L229.1 68.1 L237.8 68.0 L246.6 67.5 L255.3 67.1 L264.1 66.6 L272.8 66.1 L281.5 65.4 L290.3 64.4 L298.9 63.4 L307.7 62.7 L316.4 62.0 L325.1 61.3 L333.8 60.4 L342.6 59.6 L351.3 58.8 L360.0 58.1 L368.8 57.8 L377.5 57.4 L386.2 57.8 L393.3 62.4 L395.8 70.8 L396.6 79.5 L397.2 88.2 L397.7 97.0 L398.2 105.7 L398.9 114.4 L399.6 123.2 L400.5 131.9 L401.4 140.6 L402.5 149.3 L403.6 158.0 L404.6 166.7 L405.6 175.4 L406.5 184.1 L407.2 192.8 L407.8 201.5 L408.2 210.3 L408.5 219.0 L408.6 227.8 L408.7 236.5 L408.9 245.3 L408.9 254.1 L408.9 262.8 L409.1 271.6 L409.3 280.3 L409.5 289.1 L409.9 297.8 L410.3 306.6 L410.7 315.3 L411.1 324.1 L411.4 332.8 L411.8 341.6 L412.9 370.7 L412.8 372.2 L412.3 373.4 L411.5 374.2 L410.4 374.7 L408.9 374.9 L386.3 374.5 L377.6 374.5 L368.8 374.4 L360.1 374.2 L351.3 374.0 L342.6 373.9 L333.8 373.7 L325.1 373.6 L316.3 373.4 L307.6 373.4 L298.8 373.3 L290.0 373.4 L281.3 373.6 L272.5 373.8 L263.8 374.0 L255.0 374.4 L246.3 374.7 L237.5 375.0 L228.8 375.3 L220.0 375.5 L211.3 375.6 L202.5 375.4 L193.8 375.1 L185.0 375.0 L176.2 374.8 L167.5 374.8 L158.7 374.7 L150.0 374.6 L141.2 374.5 L132.5 374.3 L123.7 373.6 L115.1 372.4 L106.6 370.4 L98.3 367.6 L90.2 364.1 L82.5 359.9 L75.3 355.0 L68.4 349.6 L62.2 343.5 L56.4 336.8 L51.3 329.7 L46.9 322.2 L43.0 314.3 L40.0 306.1 L37.5 297.7 L35.5 289.2 L34.1 280.6 L33.1 271.9 L32.4 263.1 L32.1 254.4 L32.0 245.6 L32.0 236.9 L32.3 228.1 L32.8 219.4 L33.3 210.6 L33.9 201.9 L34.6 193.2 L35.3 184.4 L36.1 175.7 L37.1 167.0 L38.3 158.3 L39.5 149.7 L40.7 141.0 L42.0 132.3 L43.1 123.7 L44.0 115.0 L45.3 106.3 L46.8 97.7 L48.7 89.1 L50.9 80.6 L53.7 72.3 L57.1 64.3 L61.0 56.4 L65.3 48.8Z'},
  'Dressage 3': {topEnd:39, d:'M67.0 41.8 L73.3 36.1 L81.8 36.0 L90.3 37.6 L98.8 39.4 L107.2 41.4 L115.6 43.5 L123.9 45.8 L132.1 48.3 L140.4 50.8 L148.7 53.2 L157.0 55.5 L165.4 57.7 L173.7 59.8 L182.2 61.5 L190.7 62.8 L199.3 63.5 L208.0 64.0 L216.6 64.0 L225.2 63.9 L233.9 63.6 L242.5 63.0 L251.1 62.3 L259.7 61.5 L268.3 60.5 L276.8 59.5 L285.4 58.4 L293.9 57.1 L302.5 55.9 L311.0 54.8 L319.6 53.7 L328.2 52.5 L336.7 51.5 L345.3 50.7 L353.9 50.0 L362.5 49.3 L371.2 48.9 L379.8 48.7 L388.4 48.9 L396.0 52.6 L399.0 60.6 L399.8 69.2 L400.5 77.8 L401.1 86.4 L401.4 95.0 L401.6 103.6 L401.7 112.3 L401.9 120.9 L402.8 129.5 L403.6 138.1 L404.3 146.7 L404.9 155.3 L405.4 163.9 L406.2 172.5 L406.7 181.1 L407.2 189.8 L407.7 198.4 L408.2 207.0 L408.6 215.6 L408.9 224.2 L409.6 232.9 L410.2 241.5 L410.5 250.1 L410.9 258.7 L411.4 267.3 L411.9 276.0 L412.0 284.6 L411.9 293.2 L411.5 301.9 L410.8 310.5 L409.5 319.0 L407.1 327.3 L403.7 335.2 L399.3 342.6 L393.6 349.1 L386.9 354.5 L379.3 358.6 L371.3 361.8 L363.0 364.2 L354.5 365.9 L346.0 367.0 L337.4 367.8 L328.7 368.5 L320.1 368.9 L311.5 369.1 L302.9 369.3 L294.2 369.5 L285.6 369.7 L277.0 369.9 L268.3 370.1 L259.7 370.3 L251.1 370.6 L242.4 370.8 L233.8 370.9 L225.2 371.0 L216.5 371.2 L207.9 371.3 L199.3 371.3 L190.6 371.2 L182.0 371.2 L173.4 371.4 L164.7 371.4 L156.1 371.2 L147.5 371.0 L138.8 370.8 L130.2 370.4 L121.6 369.7 L113.1 368.4 L104.7 366.4 L96.4 363.9 L88.4 360.8 L80.7 356.9 L73.3 352.5 L66.4 347.3 L60.1 341.4 L54.4 334.9 L49.4 327.8 L45.1 320.4 L41.5 312.5 L38.6 304.4 L36.3 296.0 L34.7 287.6 L33.6 279.0 L32.8 270.4 L32.2 261.8 L32.0 253.2 L32.2 244.5 L32.6 235.9 L33.0 227.3 L33.2 218.6 L33.5 210.0 L33.9 201.4 L34.3 192.8 L35.2 184.2 L36.1 175.6 L36.8 167.0 L37.5 158.4 L38.2 149.8 L39.1 141.2 L40.2 132.6 L41.6 124.1 L43.3 115.6 L45.1 107.2 L47.3 98.8 L49.8 90.6 L52.5 82.4 L55.1 74.2 L57.8 65.9 L60.7 57.8 L63.6 49.7Z'},
  'Icelandic': {topEnd:42, d:'M49.7 51.0 L58.0 49.0 L66.7 50.2 L75.4 51.6 L84.1 52.8 L92.8 54.2 L101.4 56.0 L110.0 57.8 L118.7 59.3 L127.3 60.9 L135.9 62.5 L144.6 63.9 L153.2 65.6 L161.8 67.7 L170.4 69.3 L179.1 70.1 L187.9 70.3 L196.7 70.4 L205.5 70.5 L214.3 70.4 L223.0 69.7 L231.7 68.4 L240.4 66.9 L249.1 65.4 L257.7 63.9 L266.4 62.5 L275.0 60.8 L283.6 59.0 L292.2 57.0 L300.8 55.2 L309.4 53.5 L318.1 52.0 L326.7 50.5 L335.3 48.6 L343.8 46.6 L352.4 44.4 L360.9 42.3 L369.5 40.5 L378.1 39.0 L386.8 37.6 L395.5 36.4 L404.3 36.0 L410.8 41.2 L412.0 49.8 L412.0 58.6 L411.8 67.4 L411.7 76.2 L411.7 85.0 L411.8 93.8 L411.6 102.6 L410.9 111.3 L409.4 120.0 L406.9 128.4 L403.5 136.5 L398.9 144.0 L393.5 150.9 L387.2 157.0 L380.3 162.4 L373.1 167.5 L365.9 172.5 L358.5 177.2 L351.0 181.9 L343.6 186.6 L336.5 191.7 L329.6 197.2 L323.5 203.5 L318.3 210.6 L314.1 218.3 L310.8 226.4 L308.1 234.8 L306.0 243.3 L304.5 252.0 L303.5 260.7 L302.9 269.5 L302.5 278.2 L302.0 287.0 L301.7 295.8 L301.4 304.6 L300.9 313.4 L299.9 322.1 L298.5 330.8 L296.5 339.3 L293.8 347.7 L290.3 355.7 L286.0 363.4 L280.7 370.4 L274.8 376.9 L268.2 382.7 L261.1 387.9 L253.8 392.7 L246.2 397.2 L238.4 401.2 L230.2 404.4 L221.9 407.3 L213.5 409.6 L204.8 411.4 L196.1 412.5 L187.4 413.2 L178.6 413.6 L169.8 413.6 L161.0 413.2 L152.3 412.4 L143.6 411.1 L134.9 409.6 L126.3 407.9 L117.8 405.7 L109.5 403.0 L101.3 399.7 L93.4 395.9 L85.6 391.8 L78.3 386.9 L71.4 381.5 L65.0 375.5 L59.1 369.0 L53.9 361.9 L49.3 354.4 L45.6 346.4 L42.6 338.2 L40.4 329.7 L38.6 321.1 L37.1 312.4 L35.8 303.7 L34.7 295.0 L33.9 286.3 L33.4 277.5 L33.1 268.7 L32.9 259.9 L33.0 251.1 L33.0 242.3 L32.9 233.6 L32.7 224.8 L32.4 216.0 L32.2 207.2 L32.1 198.4 L32.0 189.6 L32.0 180.9 L32.2 172.1 L32.3 163.3 L32.6 154.5 L33.5 145.8 L34.5 137.0 L35.3 128.3 L36.4 119.6 L37.7 110.9 L39.2 102.2 L40.6 93.5 L42.0 84.9 L43.4 76.2 L44.7 67.5 L46.0 58.8Z'},
  'Jump': {topEnd:41, d:'M88.4 40.5 L94.8 36.0 L102.7 36.2 L110.4 37.9 L118.2 39.4 L126.0 41.0 L133.7 42.8 L141.4 44.6 L149.1 46.6 L156.7 48.7 L164.4 50.7 L172.0 52.9 L179.7 55.0 L187.4 56.9 L195.2 58.3 L203.0 59.5 L210.9 60.4 L218.8 61.0 L226.7 61.3 L234.6 61.5 L242.6 61.6 L250.5 61.5 L258.4 61.3 L266.3 61.0 L274.3 60.4 L282.1 59.6 L290.0 58.8 L297.9 58.1 L305.8 57.4 L313.7 56.9 L321.7 56.5 L329.6 56.1 L337.5 55.6 L345.4 55.1 L353.3 54.6 L361.2 54.2 L369.2 54.0 L377.1 53.9 L385.0 54.1 L392.9 54.5 L400.8 55.4 L406.3 60.7 L407.3 68.6 L407.0 76.5 L406.7 84.4 L406.3 92.3 L406.1 100.3 L406.1 108.2 L406.2 116.1 L406.5 124.0 L406.8 132.0 L407.1 139.9 L407.6 147.8 L408.0 155.7 L408.5 163.6 L408.9 171.6 L409.3 179.5 L409.8 187.4 L410.2 195.3 L410.6 203.2 L411.0 211.1 L411.3 219.1 L411.5 227.0 L411.8 234.9 L412.0 242.8 L412.0 250.8 L411.8 258.7 L411.3 266.6 L410.2 274.5 L408.4 282.2 L405.5 289.6 L401.6 296.5 L396.7 302.7 L390.7 307.9 L383.9 312.0 L376.6 314.9 L368.9 316.9 L361.1 318.2 L353.2 319.1 L345.3 319.9 L337.4 320.5 L329.5 320.9 L321.6 321.3 L313.7 321.8 L305.7 322.3 L297.8 322.9 L289.9 323.4 L282.0 323.8 L274.1 324.2 L266.2 324.7 L258.3 325.2 L250.3 325.6 L242.4 325.9 L234.5 326.3 L226.6 326.7 L218.6 326.9 L210.7 326.9 L202.8 326.9 L194.9 326.9 L186.9 327.0 L179.0 327.1 L171.1 327.1 L163.1 327.3 L155.2 327.4 L147.3 327.4 L139.4 327.3 L131.4 327.0 L123.6 326.1 L115.8 324.3 L108.3 321.9 L100.9 319.1 L93.7 315.7 L86.8 311.8 L80.3 307.2 L74.3 302.1 L68.6 296.5 L63.4 290.6 L58.6 284.2 L54.2 277.7 L50.1 270.9 L46.4 263.9 L43.0 256.7 L40.1 249.3 L37.7 241.8 L35.7 234.1 L34.1 226.3 L33.1 218.5 L32.4 210.6 L32.0 202.7 L32.0 194.7 L32.2 186.8 L32.7 178.9 L33.4 171.0 L34.5 163.1 L36.0 155.3 L37.7 147.6 L39.8 139.9 L42.2 132.4 L44.8 124.9 L47.8 117.6 L50.9 110.3 L54.3 103.1 L57.8 96.0 L61.3 88.8 L64.9 81.8 L68.6 74.8 L72.4 67.8 L76.2 60.9 L80.0 53.9 L83.9 47.0Z'}
};
// Designs saved when pads had a separate shape and cut open as the closest traced shape.
const legacyShapes = {
  'Dressage · Classic':'Dressage 1', 'Dressage · Contoured':'Dressage 2',
  'All Purpose · Classic':'AP 2', 'All Purpose · Contoured':'AP 1',
  'Jump · Classic':'Jump', 'Jump · Contoured':'Jump', 'Icelandic · Classic':'Icelandic', 'Icelandic · Contoured':'Icelandic'
};
export const trims = {Forest:'#405c48', Cream:'#e6dec5', Chestnut:'#795a46', Navy:'#394d65', Black:'#292c2a', Burgundy:'#804352'};
export const threads = {Ivory:'#fff8dd', Gold:'#d8b969', Navy:'#283c55', Black:'#282725', Rose:'#cf8188', White:'#ffffff'};
export const fonts = {...families, Serif:"Baskervville, Georgia, serif", Sans:"Mulish, Arial, sans-serif", Italic:"Baskervville, Georgia, serif"};
export const materials = ['Satin','Velvet','Sport Mesh','Polyester Drill','Soft Shimmer','Light Sparkle'];
export const materialNotes = {
  'Satin':'Smooth, glossy finish that catches the light.',
  'Velvet':'Soft, deep pile with a rich, muted sheen.',
  'Sport Mesh':'Open, airy weave to help keep the back cool.',
  'Polyester Drill':'Hard-wearing twill for everyday schooling.',
  'Soft Shimmer':'A soft sparkle finish for shows and special days.',
  'Light Sparkle':'A light, sparkling finish for shows and special days.'
};
export const fabricColours = {
  "Satin":{"Buttercream Ivory":"#F1E8D2", "Pearl White":"#F0F0EA", "Mushroom Taupe":"#A99F8D", "Warm Sand":"#A99A79", "Antique Gold":"#A98443", "Honey Camel":"#A77E43", "Marigold":"#C58A24", "Peach Blush":"#E9BBA9", "Rose Gold":"#C78E83", "Petal Pink":"#D994A2", "Wine Red":"#76283B", "Scarlet Red":"#D20B21", "Deep Plum":"#3C1720", "Blackberry Wine":"#4B1E2A", "Oxblood":"#5B2028", "Pale Mint":"#C8DCCB", "Dusty Sage":"#969B87", "Soft Olive Sage":"#A4AA8E", "Deep Forest Green":"#143D35", "Midnight Green":"#101B18", "Ice Blue":"#B9D2D4", "Petrol Blue":"#174A60", "Midnight Navy":"#171D2D", "Jet Black":"#111111", "Electric Blue":"#168BC4", "Royal Blue":"#2056A1", "Deep Navy":"#0B2445", "Cocoa Brown":"#6A4B3A", "Charcoal Brown":"#403A37", "Tangerine Orange":"#F07510"},
  "Velvet":{"Snow White":"#F2EFE6", "Pearl Ivory":"#F0EADC", "Soft Cream":"#E8DFC9", "Champagne Beige":"#D5C4A5", "Oat Beige":"#C9B99B", "Warm Sand":"#B9A88E", "Mushroom Taupe":"#9B8D7D", "Mocha Taupe":"#887B6D", "Smoke Grey":"#77736D", "Charcoal Grey":"#5B5A56", "Camel":"#B78A50", "Honey Tan":"#B28B55", "Golden Ochre":"#B98832", "Mustard Yellow":"#D0A51D", "Olive Green":"#85894E", "Pale Blush":"#E8BFC0", "Dusty Rose":"#C9878B", "Coral Pink":"#D77B7B", "Cherry Red":"#D51E2B", "Wine Red":"#862D3F", "Burgundy":"#6C2638", "Deep Wine":"#5B202C", "Pale Mint":"#BFE0D8", "Forest Green":"#28624D", "Ice Blue":"#A8D5E1", "Sky Blue":"#77B9D2", "Ocean Blue":"#4D9FB8", "Dusty Blue":"#6497B1", "Slate Blue":"#58758D", "Midnight Navy":"#17243A", "Dusty Mauve":"#A997A5", "Tangerine":"#E87520", "Onyx Black":"#171717"},
  "Sport Mesh":{"Pearl Grey":"#D5D3CC", "Oatmeal":"#BFB6A6", "Mist Grey":"#AEBCC0", "Sage Green":"#A1A78D", "Coral":"#E88968", "Dusty Sky Blue":"#75A9C7", "Graphite":"#606568", "Petrol Blue":"#1F5D78", "Cocoa Brown":"#70503B", "Midnight Navy":"#172C44", "Jet Black":"#17191A", "Buttercream":"#E9E1B5", "Blush Pink":"#E7A0A9", "Lemon":"#D9D879", "Ice Blue":"#A8D9DF", "Dusty Pink":"#D6A0A1", "Burgundy":"#70273B", "Ivory":"#EDE9D9", "Deep Navy":"#152C49", "Bottle Green":"#263F39", "Wine":"#722A46", "Pale Sage":"#B1B99A", "Warm Chestnut":"#80533B", "Olive":"#777A49", "Caramel Brown":"#946442"},
  "Polyester Drill":{"Ivory":"#F0EBDD", "Sand Beige":"#D4C3A6", "Camel":"#B98A55", "Chocolate Brown":"#5A4033", "Taupe":"#9C8C7D", "Light Grey":"#C7C9C7", "Charcoal Grey":"#555A5B", "Black":"#171717", "Blush Pink":"#E1B5B8", "Dusty Rose":"#C98791", "Burgundy":"#762A42", "Coral Red":"#D94D50", "Sage Green":"#A6B197", "Forest Green":"#2E5947", "Navy":"#1D2E4B"},
  "Soft Shimmer":{"Sage Glimmer":"#A5A58A", "Ice Blue Sparkle":"#A9D3D9", "Champagne Shimmer":"#D5B45D", "Golden Glow":"#D7AC34", "Rose Champagne":"#C9A39A", "Antique Gold Glint":"#C29C35", "Midnight Sparkle":"#242020", "Copper Rose":"#B77A69", "Turquoise Glimmer":"#178E9D", "Berry Sparkle":"#B72A55", "Copper Glow":"#A65C34", "Bronze Dazzle":"#9C7950", "Olive Gold":"#827A3A", "Silver Taupe":"#8D8179", "Raspberry Shimmer":"#A63A5B"},
  "Light Sparkle":{"Black Cherry":"#251A22", "Jet Black":"#171817", "Midnight Navy":"#17233E", "Soft Black":"#1B1A1C", "Deep Navy":"#10263D", "Misty Blue":"#9BAEB0", "Dusty Mauve":"#A8959D", "Sage Olive":"#92947A", "Graphite Grey":"#55595A"}
};
// Old studio names, mapped so a saved or shared design still opens.
const materialAliases = {'Shiny Satin':'Satin','Air Mesh':'Sport Mesh','Glitter':'Soft Shimmer','Cotton & Knits':'Satin','Specialty':'Satin'};
// Previous single colour list, used only to pick a close shade when an old save is opened.
const legacyColours = {Sage:'#91a284', Forest:'#3f5b49', Navy:'#394b65', Clay:'#b77960', Blush:'#cea4a4', Cream:'#e4ddc7', Burgundy:'#804352', Black:'#383a38', Sky:'#9dbbd0', Lilac:'#ad9cb9', Teal:'#427a79', White:'#f4f3ea'};
export function resolveMaterial(name) {
  if (materials.includes(name)) return name;
  return materialAliases[name] || materials[0];
}
function parseHex(value) {
  let hex = String(value || '').replace('#','');
  if (hex.length === 3) hex = [...hex].map(ch => ch + ch).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;
  return [parseInt(hex.slice(0,2),16), parseInt(hex.slice(2,4),16), parseInt(hex.slice(4,6),16)];
}
export function palette(material) {
  return fabricColours[resolveMaterial(material)] || fabricColours[materials[0]];
}
export function baseHex(material, name) {
  const colours = palette(material);
  return colours[name] || colours[Object.keys(colours)[0]];
}
function shadeRGB(hex) {
  return [1,3,5].map(i => parseInt(hex.slice(i,i+2),16));
}
function shadeHSL(hex) {
  const [R,G,B] = shadeRGB(hex).map(v => v/255);
  const max = Math.max(R,G,B), min = Math.min(R,G,B), d = max-min;
  let h = 0;
  if (d) {
    if (max === R) h = ((G-B)/d)%6;
    else if (max === G) h = (B-R)/d+2;
    else h = (R-G)/d+4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const l = (max+min)/2;
  const s = d === 0 ? 0 : d/(1-Math.abs(2*l-1));
  return {h,s,l};
}
function shadeLight(hex) {
  const rgb = shadeRGB(hex).map(v => {
    v /= 255;
    return v <= 0.03928 ? v/12.92 : ((v+0.055)/1.055)**2.4;
  });
  return 0.2126*rgb[0] + 0.7152*rgb[1] + 0.0722*rgb[2];
}
// Fly veil shades keep the pad colour name, grouped by colour and ordered light to dark.
export const veilFamilies = ['Neutrals','Yellows','Oranges','Browns','Pinks','Reds','Purples','Greens','Blues'];
function veilFamily(name, hex) {
  const n = name.toLowerCase();
  const {h,s,l} = shadeHSL(hex);
  if (n.includes('cherry')) return 'Reds';
  if (n.includes('rose')) return 'Pinks';
  if (/\b(white|ivory|cream|grey|gray|black|charcoal|graphite|smoke|onyx|oatmeal)\b/.test(n) || n.includes('pearl grey') || n.includes('soft black') || n.includes('midnight sparkle') || n.includes('silver taupe')) return 'Neutrals';
  if (/taupe|beige|sand|oat |champagne beige|mushroom|pearl ivory|snow white/.test(n)) return 'Neutrals';
  if (/gold|marigold|ochre|mustard|lemon|buttercream|champagne shimmer|golden|olive gold/.test(n)) return 'Yellows';
  if (/tangerine|orange/.test(n) || n === 'coral') return 'Oranges';
  if (/brown|camel|cocoa|chocolate|chestnut|caramel|bronze|honey|mocha|copper glow/.test(n)) return 'Browns';
  if (/pink|blush|petal|peach|coral pink/.test(n)) return 'Pinks';
  if (/red|wine|burgundy|oxblood|cherry|scarlet|berry|raspberry/.test(n)) return 'Reds';
  if (/plum|mauve|purple|lilac|violet/.test(n)) return 'Purples';
  if (/green|mint|sage|olive|forest|bottle/.test(n)) return 'Greens';
  if (/blue|navy|ice|sky|ocean|petrol|slate|misty|turquoise|mist grey/.test(n)) return 'Blues';
  if (s < 0.14) return 'Neutrals';
  if (h < 20 || h >= 345) return l > 0.62 ? 'Pinks' : 'Reds';
  if (h < 38) return l > 0.55 ? 'Oranges' : 'Browns';
  if (h < 68) return 'Yellows';
  if (h < 165) return 'Greens';
  if (h < 255) return 'Blues';
  if (h < 320) return 'Purples';
  return l > 0.62 ? 'Pinks' : 'Reds';
}
function shadeDistinction(index, count) {
  if (count === 2) return ['lighter','deeper'][index];
  if (count === 3) return ['lightest','deeper','deepest'][index];
  if (count === 4) return ['lightest','lighter','deeper','deepest'][index];
  if (index === 0) return 'lightest';
  if (index === count-1) return 'deepest';
  return `shade ${index+1}`;
}
let veilShadeGroups;
export function veilShades() {
  if (veilShadeGroups) return veilShadeGroups;
  const byHex = new Map();
  for (const material of materials) {
    for (const [base, hex] of Object.entries(fabricColours[material])) {
      const key = hex.toUpperCase();
      const current = byHex.get(key);
      if (!current) byHex.set(key, {material, base, name:base, hex:key, light:shadeLight(key)});
      else if (base === 'Black') Object.assign(current, {material, base, name:'Black'});
    }
  }
  const shades = [...byHex.values()];
  const named = new Map();
  for (const shade of shades) {
    if (!named.has(shade.name)) named.set(shade.name, []);
    named.get(shade.name).push(shade);
  }
  for (const group of named.values()) {
    group.sort((a,b) => b.light-a.light || a.hex.localeCompare(b.hex));
    group.forEach((shade, index) => {
      shade.label = group.length > 1 ? `${shade.name}, ${shadeDistinction(index, group.length)}` : shade.name;
    });
  }
  veilShadeGroups = veilFamilies.map(family => ({
    family,
    shades: shades.filter(shade => veilFamily(shade.name, shade.hex) === family)
      .sort((a,b) => b.light-a.light || a.name.localeCompare(b.name))
  })).filter(group => group.shades.length);
  return veilShadeGroups;
}
export function veilShadeFor(material, base) {
  const hex = baseHex(material, base).toUpperCase();
  for (const group of veilShades()) {
    const found = group.shades.find(shade => shade.hex === hex);
    if (found) return {...found, family:group.family};
  }
  return null;
}
// An absent override follows the pad, including future changes to its fabric.
export function veilLabel(pad) {
  const {material, base} = pad.veil || pad;
  return veilShadeFor(material, base)?.label || base;
}
// Preview only. The mane is often a different colour from the face.
export const horseCoats = {
  'Light grey':     {coat:'#e3dfd7', mane:'#d6d2ca'},
  'Palomino':       {coat:'#dfaf66', mane:'#f0dfbb'},
  'Buckskin':       {coat:'#c69963', mane:'#271e19'},
  'Dun':            {coat:'#a08a70', mane:'#332b24'},
  'Chestnut':       {coat:'#b45b2c', mane:'#a34b22'},
  'Steel grey':     {coat:'#80838a', mane:'#43464d'},
  'Bay':            {coat:'#80472e', mane:'#2b1c19'},
  'Liver chestnut': {coat:'#74362a', mane:'#653027'},
  'Dark bay':       {coat:'#492b21', mane:'#191616'},
  'Black':          {coat:'#252427', mane:'#1b1a1d'}
};
// Keep the named colour when the new fabric has it; otherwise the closest shade, or the first colour.
export function pickBase(material, name, hexHint) {
  const colours = palette(material);
  if (name && Object.hasOwn(colours, name)) return name;
  const rgb = parseHex(hexHint || (name && legacyColours[name]));
  if (!rgb) return Object.keys(colours)[0];
  let best = Object.keys(colours)[0], bestD = Infinity;
  for (const [colour, hex] of Object.entries(colours)) {
    const [r,g,b] = parseHex(hex);
    const d = (rgb[0]-r)**2 + (rgb[1]-g)**2 + (rgb[2]-b)**2;
    if (d < bestD) { bestD = d; best = colour; }
  }
  return best;
}
// Each stitch pattern is one tile (w x h, in pad outline units) that repeats across the pad.
// The preview raises the fabric between stitch lines, so a new design only needs its stitch path.
// depth: how full the puff is (1 = default); soften: puff spread, defaults to a third of the smaller tile side.
import {photoQuilts} from '../quilting.js';
export const quiltDesigns = {
  Diamond: {path:'M-3 -2.4 15 12 33 -2.4M-3 26.4 15 12 33 26.4', w:30, h:24, depth:1, note:'Criss-cross diamonds'},
  Channel: {path:'M-2 6H32', w:30, h:12, depth:.8, note:'Straight lines'},
  Wave: {path:'M-14 7Q-7 -.7 0 7T14 7T28 7T42 7', w:28, h:12, depth:.8, note:'Soft waves'},
  ...photoQuilts
};
export const quilts = Object.keys(quiltDesigns);
// How light behaves on each fabric. shade/lift: darkening and lightening from the puff; gloss/shine:
// highlight tightness and strength; grain: fine surface relief when there is no texture.
// texture: a seamless grey weave tile (from the fabric photo), tiled at textureScale outline units per tile
// pixel; textureDepth: how much it raises the surface; textureTone: how much it lightens and darkens directly.
// sheen: a broad diagonal band of light, as satin catches it (amount, width as a share of the pad).
// pile: pale edges where velvet's pile turns away from the viewer.
// glints: sparkles per square unit, glintSize: their radius in units.
// byColour: overrides for particular base colours. shadow tints the fabric's shadows (black otherwise),
// sheenTone replaces the lighter shade of the base that fills the sheen band.
export const materialLook = {
  'Satin':          {shade:.8,  lift:.95, gloss:10, shine:.55, grain:'fine',  grainAmount:.002, texture:null,
                     sheen:{amount:.6, width:.16},
                     byColour:{
                       'Buttercream Ivory':{shade:1.25, lift:.4, shine:.3, shadow:'#8a6630', sheenTone:'#fbeac4', sheen:{amount:.4, width:.16}},
                       'Pearl White':      {shade:1.25, lift:.4, shine:.3, shadow:'#5e6680', sheenTone:'#f3eef8', sheen:{amount:.4, width:.16}}}},
  'Velvet':         {shade:1.45,lift:.3,  gloss:2,  shine:.04, grain:'pile',  grainAmount:.04,
                     texture:'assets/weave-velvet.png', textureScale:.42, textureDepth:.2, textureTone:.3, pile:.55},
  'Sport Mesh':     {shade:.7,  lift:.35, gloss:6,  shine:.05, grain:'mesh',  grainAmount:.22,
                     texture:'assets/weave-sport-mesh.png', textureScale:.26, textureDepth:1.4, textureTone:.9},
  'Polyester Drill':{shade:.75, lift:.4,  gloss:6,  shine:.05, grain:'twill', grainAmount:.09,
                     texture:'assets/weave-polyester-drill.png', textureScale:.42, textureDepth:1.1, textureTone:.7},
  'Soft Shimmer':   {shade:.85, lift:.8,  gloss:14, shine:.35, grain:'fine',  grainAmount:.006,
                     texture:'assets/weave-soft-shimmer.png', textureScale:.38, textureDepth:.6, textureTone:.5,
                     glints:.01, glintSize:.8},
  'Light Sparkle':  {shade:.85, lift:.75, gloss:18, shine:.45, grain:'fine',  grainAmount:.006,
                     texture:'assets/weave-light-sparkle.png', textureScale:.36, textureDepth:.8, textureTone:.6,
                     glints:.02, glintSize:1.05}
};
export const bindings = ['Classic binding','Piped binding'];
// Grown-up pads: the binding runs all the way round in its own colour ('Match pad' or a trims colour);
// the edge trim runs just inside it along the front, bottom and back only, stopping at the top corners.
// Each trim is a list of lines: inset from the pad edge and width in outline units; look: 'cord' (default),
// 'twist' (rope cord) or 'beads' (a row of stones, gap = spacing). A new style only needs an entry here.
// colour: a trim that always comes in one colour, so the rider picks no trim colour for it.
export const MATCH_PAD = 'Match pad';
export const edgeTrims = {
  'None': null,
  'Piping': {lines:[{inset:6, width:1.8}], note:'A single rolled cord'},
  'Double piping': {lines:[{inset:5.2, width:1.3},{inset:8.4, width:1.3}], note:'Two fine cords'},
  'Twisted cord': {lines:[{inset:7, width:4.2, look:'twist'}], note:'Rope-twist cord'},
  'Crystal line': {lines:[{inset:7, width:3.7, look:'beads', gap:5}], colour:'#eef0f2', note:'A row of diamanté stones'}
};
export const edges = Object.keys(edgeTrims);
export const trimColours = {White:'#f7f5ef', Cream:'#e6dbb8', Silver:'#c9ccd0', Gold:'#d2b46a', 'Rose gold':'#d3a08f', Black:'#26282a'};
export function edgeHex(d) {
  return edgeTrims[d.edge]?.colour || trimColours[d.edgeColour] || trimColours.Cream;
}
// e.g. 'Cream piping' or 'Crystal line'.
export function edgeName(d) {
  return edgeTrims[d.edge]?.colour ? d.edge : `${d.edgeColour} ${d.edge.toLowerCase()}`;
}
// e.g. 'Chestnut binding · Cream piping' or 'Self-coloured binding'.
export function trimLabel(d) {
  const binding = (d.trim === MATCH_PAD ? 'Self-coloured' : d.trim) + ' binding';
  return d.edge && d.edge !== 'None' ? `${binding} · ${edgeName(d)}` : binding;
}
export function bindingHex(d) {
  return d.trim === MATCH_PAD ? baseHex(d.material, d.base) : trims[d.trim] || trims.Chestnut;
}
export const heartMotifs = ['Filled heart','Outline heart'];
export const heartColours = {Red:'#c62838','Blush pink':'#f4b6c2',Ivory:'#fff8dd'};
export const motifs = ['Indian flag','Straight Indian flag','Horseshoe','Star',...heartMotifs];
export const steps = ['Shape','Material','Base colour','Embroidery','Quilting','Binding & trim','Complete your set','Review your pad'];
// Optional matching pieces, in the order they appear in the 'Complete your set' step.
export const setPieces = ['bonnet','bellBoots','boots','rug'];
export function freshSet() { return {bonnet:false, bellBoots:false, boots:false, rug:false}; }
export function freshDesign() {
  return {version:3, shape:'Dressage 1', horseCoat:'Dark bay', material:'Satin', base:'Petrol Blue', quilt:'Diamond', trim:MATCH_PAD, edge:'Twisted cord', edgeColour:'Gold', items:[], set:freshSet()};
}
// Placeholder wording for every photo slot still waiting on a picture. Edit the text here only;
// the curator will send exact wording per spot. Keys are referenced from app.js and studio.js.
export const placeholders = {
  'tile:bell-boots': 'Photo to come: bell boots on the horse',
  'header:bell-boots': 'Photo to come: bell boots on the horse, side view around the pastern and hoof',
  'card:bell-boots': 'Photo to come: bell boots on the horse, side view around the pastern and hoof',
  'card:brushing-boots': 'Photo to come: brushing boots on the lower leg',
  'card:stable-rug': 'Photo to come: stable rug on the horse',
  'card:fly-sheet': 'Photo to come: fly sheet on the horse',
  'set:bell-boots': 'Photo to come: bell boots (overreach boots) laid on grass',
  'studio:bellBoots': 'Photo to come: bell boots to match your pad',
  'card:exercise-sheet': 'Photo to come: exercise sheet on the horse'
};
export function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
export function itemLabel(item) {
  if (item.kind === 'name') return item.text || 'Name';
  return item.kind === 'motif' ? item.motif : 'Custom logo';
}
export function normalise(value) {
  if (!value || !(Object.hasOwn(trims,value.trim) || value.trim === MATCH_PAD) || !quilts.includes(value.quilt)) return null;
  const design = freshDesign();
  // Designs saved before the 'Complete your set' step have no set: they load with every add-on off.
  if (value.set && typeof value.set === 'object') for (const key of setPieces) design.set[key] = value.set[key] === true;
  const veil = value.veil;
  if (design.set.bonnet && materials.includes(veil?.material) &&
      typeof veil.base === 'string' && Object.hasOwn(palette(veil.material), veil.base)) {
    design.veil = {material:veil.material, base:veil.base};
  }
  if (typeof value.horseCoat === 'string' && Object.hasOwn(horseCoats,value.horseCoat)) {
    design.horseCoat = value.horseCoat;
  } else if (design.set.bonnet) {
    // Before coats were shared, an omitted fly veil coat meant Bay.
    design.horseCoat = 'Bay';
  }
  design.material = resolveMaterial(value.material);
  design.base = pickBase(design.material, value.base);
  for (const key of ['trim','quilt']) design[key] = value[key];
  if (value.version !== 2 && value.version !== 3) return design;
  const shape = Object.hasOwn(shapes,value.shape) ? value.shape : legacyShapes[value.shape+' · '+value.cut];
  if (!shape || !Array.isArray(value.items)) return null;
  design.shape = shape;
  if (value.version === 3) {
    if (!edges.includes(value.edge) || !Object.hasOwn(trimColours,value.edgeColour)) return null;
    design.edge = value.edge; design.edgeColour = value.edgeColour;
  } else {
    // Version 2 had one binding style that ran all the way round: piped becomes cream piping, classic becomes none.
    if (!bindings.includes(value.binding)) return null;
    design.edge = value.binding === 'Piped binding' ? 'Piping' : 'None'; design.edgeColour = 'Cream';
  }
  for (const item of value.items) {
    if (!item || ![item.x,item.y,item.size].every(Number.isFinite) || item.size < 12 || item.size > 135) return null;
    const copy = {kind:item.kind,x:item.x,y:item.y,size:item.size};
    if (item.kind === 'name' && typeof item.text === 'string' && Object.hasOwn(fonts,item.font) && Object.hasOwn(threads,item.thread)) {
      Object.assign(copy,{text:item.text.slice(0,32),font:item.font,thread:item.thread});
    } else if (item.kind === 'motif' && motifs.includes(item.motif)) {
      copy.motif = item.motif;
      if (heartMotifs.includes(item.motif)) {
        const colour = item.motifColour ?? 'Red';
        if (typeof colour !== 'string' || !Object.hasOwn(heartColours,colour)) return null;
        copy.motifColour = colour;
      }
    }
    else if (item.kind === 'logo' && typeof item.src === 'string' && /^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(item.src) && Number.isFinite(item.ratio) && item.ratio > 0) {
      Object.assign(copy,{src:item.src,ratio:item.ratio});
    } else return null;
    design.items.push(copy);
  }
  return design;
}
export const kidsShapes = {
  Pebble: { Standard: { d: 'M44.4 1.2 L59.3 0.1 L74.4 0.4 L88.9 1.2 L103.0 3.3 L116.7 7.2 L129.9 12.2 L142.9 17.7 L155.9 23.2 L169.2 28.3 L182.9 32.4 L197.2 35.0 L211.6 36.5 L226.1 36.8 L240.6 36.6 L255.0 35.8 L269.4 34.5 L283.8 32.7 L298.1 31.2 L312.5 29.8 L326.9 28.5 L341.3 27.4 L355.7 26.3 L370.0 25.3 L384.4 24.1 L398.8 23.4 L400.0 37.5 L399.8 52.0 L399.5 66.5 L399.3 81.0 L399.2 95.4 L399.4 109.9 L399.5 124.4 L399.3 138.9 L399.1 153.4 L399.0 167.8 L398.8 182.3 L398.3 196.8 L397.9 211.3 L397.4 225.7 L397.1 240.2 L396.7 254.7 L395.2 269.1 L391.6 283.1 L385.5 295.9 L376.6 307.0 L365.2 315.8 L352.5 322.2 L338.8 326.2 L324.6 327.5 L310.2 327.5 L295.8 327.5 L281.3 327.4 L266.8 327.2 L252.4 326.8 L238.0 326.3 L223.5 326.2 L209.0 326.2 L194.5 326.1 L180.0 325.8 L165.5 325.5 L151.0 325.4 L136.6 324.9 L122.2 324.4 L107.7 324.2 L93.3 322.8 L79.5 319.0 L66.4 313.1 L54.3 305.2 L43.3 295.8 L33.4 285.1 L24.5 273.7 L17.0 261.6 L11.0 248.8 L6.3 235.5 L3.1 221.6 L1.2 207.3 L0.2 192.9 L0.0 178.4 L0.8 163.9 L2.2 149.6 L4.1 135.3 L7.1 121.1 L9.7 107.0 L13.1 93.0 L17.0 79.2 L21.3 65.6 L25.4 51.9 L30.4 38.5 L35.3 25.3 L40.0 11.9Z', w: 400, h: 327.52 } },
  Poppy: { Standard: { d: 'M44.3 0.6 L60.4 0.4 L74.9 1.7 L89.4 3.9 L103.6 6.9 L117.6 10.5 L131.5 14.6 L145.4 18.7 L159.4 22.2 L173.7 24.9 L188.1 26.8 L202.5 28.2 L217.1 29.1 L231.7 29.2 L246.3 29.0 L261.0 28.5 L275.5 27.1 L289.8 24.9 L304.1 22.4 L318.3 20.0 L332.7 17.7 L347.0 15.3 L361.2 12.8 L375.4 10.2 L389.8 7.7 L399.4 11.9 L399.9 26.5 L400.0 41.1 L400.0 55.8 L400.0 70.4 L400.0 85.0 L400.0 99.7 L400.0 114.3 L399.8 129.0 L399.4 143.5 L399.4 158.0 L399.7 172.6 L399.9 187.2 L400.0 201.8 L399.8 216.5 L399.2 231.2 L398.0 245.7 L396.4 259.0 L393.9 271.5 L388.8 284.4 L380.5 296.1 L369.4 305.4 L356.7 312.3 L343.0 316.8 L328.6 318.7 L313.9 318.9 L299.3 318.9 L284.6 319.1 L270.0 319.2 L255.4 319.1 L240.8 319.2 L226.2 319.3 L211.6 319.7 L196.9 319.9 L182.3 320.0 L167.7 320.0 L153.0 320.0 L138.4 320.0 L123.7 319.9 L109.1 319.5 L94.6 317.5 L80.7 313.5 L67.4 307.6 L54.9 300.3 L43.3 291.6 L32.8 281.5 L23.8 270.1 L16.4 257.7 L10.9 244.3 L6.6 230.5 L3.3 216.5 L1.2 202.0 L0.2 187.4 L0.0 172.8 L0.6 158.2 L1.9 143.7 L3.9 129.4 L6.6 115.3 L9.7 101.2 L13.2 87.1 L17.1 73.2 L21.3 59.3 L25.9 45.6 L31.0 32.2 L36.4 18.9 L42.1 5.8Z', w: 400, h: 319.98 } },
  Clover: { Standard: { d: 'M75.2 0.0 L83.1 2.4 L109.1 11.4 L126.3 17.8 L158.2 29.0 L176.2 35.7 L181.6 37.2 L186.1 37.8 L191.0 37.5 L215.8 34.3 L250.6 30.5 L297.4 24.5 L312.7 23.0 L340.6 20.7 L361.5 18.4 L384.3 15.3 L394.8 14.2 L397.2 35.4 L397.9 47.1 L399.5 102.5 L400.0 154.1 L399.3 220.7 L398.5 254.2 L397.7 271.7 L396.3 285.5 L393.7 300.1 L391.8 307.6 L389.9 313.9 L387.6 319.9 L385.1 325.7 L382.0 331.6 L378.7 337.1 L375.5 341.7 L372.4 345.6 L369.0 349.2 L365.5 352.2 L361.5 355.0 L357.2 357.5 L352.4 359.8 L347.4 361.7 L338.9 364.1 L330.6 365.7 L321.7 366.6 L310.9 366.7 L133.1 359.3 L124.3 358.3 L115.2 356.8 L103.5 354.3 L93.4 351.7 L83.7 348.6 L75.2 345.4 L68.2 342.1 L61.4 338.4 L52.9 332.5 L44.1 325.1 L36.8 317.8 L30.3 309.8 L23.1 298.9 L16.4 286.9 L11.6 276.3 L7.7 265.3 L4.5 253.7 L2.3 243.3 L0.8 233.4 L0.1 223.0 L0.0 211.5 L0.4 196.5 L3.6 152.5 L3.3 150.6 L3.4 149.5 L5.3 145.4 L8.4 128.2 L13.2 110.3 L16.3 101.3 L23.5 82.8 L25.6 78.0 L33.0 63.4 L47.3 39.3 L63.2 15.7 L70.2 6.2 L75.2 0.0Z', w: 400, h: 366.74 } },
};
export const kidsShapeInfo = {
  Pebble: { cad: 'Shetland 1', size: 'about 55 × 45 cm', mm: [551.9, 451.6] },
  Poppy: { cad: 'Shetland 2', size: 'about 55 × 44 cm', mm: [546.4, 437.1] },
  Clover: { cad: 'Shetland 3', size: 'about 55 × 51 cm', mm: [554.9, 508.8] },
};

export const kidsSteps = ['Pick your pad!','Pick your fabric!','Pick your colour!','Make it yours!','Pick your stitching!','Pick your edge!','Matching friends','All done'];
export const kidsSetPieces = ['bonnet','bellBoots','boots'];
export const kidsSizeGuide = 'Shetland size, for small ponies such as Shetlands and minis, roughly under 115 cm (about 11 hh), for saddles 12 inches and under.';
export const kidsSizeHelp = "Not sure? Ask us and we'll help you pick.";
export const kidsPhotoPlaceholder = 'Photo to come: pad on a Shetland pony';
export const stickerGroups = [
  {id:'ponies', title:'Pony friends', items:['Pony','Unicorn','Horseshoe']},
  {id:'sky', title:'Sky & magic', items:['Star','Rainbow','Sun','Moon','Cloud','Lightning','Planet','Crown']},
  {id:'pals', title:'Little pals', items:['Cat','Puppy','Paw print','Dinosaur','Butterfly','Flower']},
  {id:'treats', title:'Treats & fun', items:['Carrot','Ice cream','Heart','Rosette','Rocket']}
];
export const stickers = stickerGroups.flatMap(group => group.items);
export function freshKidsSet() { return {bonnet:false, bellBoots:false, boots:false}; }
export function freshKidsDesign() {
  return {version:2, audience:'kids', shape:'Pebble', cut:'Standard', material:'Satin', base:'Petal Pink', quilt:'Diamond', binding:'Classic binding', trim:'Chestnut', items:[], set:freshKidsSet()};
}
export function isKidsShape(shape) { return Object.hasOwn(kidsShapes, shape); }
export function kidsOutline(shape) { return kidsShapes[shape]?.Standard || kidsShapes.Pebble.Standard; }
export function normaliseKids(value) {
  if (!value || !Object.hasOwn(trims,value.trim) || !quilts.includes(value.quilt)) return null;
  const design = freshKidsDesign();
  if (value.set && typeof value.set === 'object') for (const key of kidsSetPieces) design.set[key] = value.set[key] === true;
  design.material = resolveMaterial(value.material);
  design.base = pickBase(design.material, value.base);
  for (const key of ['trim','quilt']) design[key] = value[key];
  if (!isKidsShape(value.shape) || value.cut !== 'Standard' || !bindings.includes(value.binding) || !Array.isArray(value.items)) return null;
  design.shape = value.shape;
  design.binding = value.binding;
  const allowedMotifs = new Set([...motifs, ...stickers]);
  for (const item of value.items) {
    if (!item || ![item.x,item.y,item.size].every(Number.isFinite) || item.size < 12 || item.size > 135) return null;
    const copy = {kind:item.kind,x:item.x,y:item.y,size:item.size};
    if (item.kind === 'name' && typeof item.text === 'string' && Object.hasOwn(fonts,item.font) && Object.hasOwn(threads,item.thread)) {
      Object.assign(copy,{text:item.text.slice(0,32),font:item.font,thread:item.thread});
    } else if (item.kind === 'motif' && allowedMotifs.has(item.motif)) copy.motif = item.motif;
    else return null;
  design.items.push(copy);
  }
  return design;
}

export function nearestColour(hexHint, paletteMap) {
  const rgb = parseHex(hexHint);
  const keys = Object.keys(paletteMap);
  if (!rgb || !keys.length) return keys[0] || null;
  let best = keys[0], bestD = Infinity;
  for (const [colour, value] of Object.entries(paletteMap)) {
    const hex = typeof value === 'string' ? value : value.hex;
    const c = parseHex(hex);
    if (!c) continue;
    const d = (rgb[0]-c[0])**2 + (rgb[1]-c[1])**2 + (rgb[2]-c[2])**2;
    if (d < bestD) { bestD = d; best = colour; }
  }
  return best;
}

export const rugTypes = {
  turnout:  {label:'Turnout rug',     kidLabel:'Weather coat',     fills:[0,100,200,300], necks:['none','attached','detachable'], fabrics:['Waterproof ripstop'], quilt:false, fabricFixed:true,
    blurb:'Waterproof and breathable, for time in the field. Choose 0, 100, 200 or 300 g fill.',
    kidBlurb:'A waterproof coat for days in the field.'},
  stable:   {label:'Stable rug',      kidLabel:'Cosy stable rug',  fills:[0,100,200,300], necks:['none','attached','detachable'], fabrics:['Polyester Drill','Satin','Velvet'], quilt:true, fabricFixed:false,
    blurb:'Quilted warmth for nights in. Not waterproof.',
    kidBlurb:'A quilted rug for nights in the stable.'},
  fleece:   {label:'Fleece / cooler', kidLabel:'Fluffy cooler',    fills:[],              necks:['none','attached'],              fabrics:['Fleece'], quilt:false, fabricFixed:true,
    blurb:'Wicks sweat after work and travels well.',
    kidBlurb:'A fluffy cooler for after a ride.'},
  fly:      {label:'Fly sheet',       kidLabel:'Bug shield',       fills:[],              necks:['none','attached','detachable'], fabrics:['Fine mesh'], quilt:false, fabricFixed:true,
    blurb:'Light mesh that keeps flies off in summer.',
    kidBlurb:'A light mesh sheet that keeps bugs off.'},
  exercise: {label:'Exercise sheet',  kidLabel:'Ride-out sheet',   fills:[],              necks:['none'],                         fabrics:['Polyester Drill','Sport Mesh'], quilt:false, fabricFixed:false,
    blurb:'Keeps the back and hindquarters warm while riding.',
    kidBlurb:'A sheet to keep your pony warm while you ride.'}
};
export const rugTypeOrder = ['turnout','stable','fleece','fly','exercise'];
export const rugSizes = [
  {inches:48, feet:`4'0"`, cm:120, cmExact:122, hh:'10.0–10.2', hhRef:'11–11.2', backSeamCm:75, group:'pony', kidLabel:'Shetland'},
  {inches:51, feet:`4'3"`, cm:130, cmExact:130, hh:'10.2–11.0', hhRef:'11.2–12', backSeamCm:85, group:'pony', kidLabel:'Small pony'},
  {inches:54, feet:`4'6"`, cm:140, cmExact:137, hh:'11.0–11.2', hhRef:'12–12.2', backSeamCm:90, group:'pony', kidLabel:'Pony'},
  {inches:57, feet:`4'9"`, cm:145, cmExact:145, hh:'11.2–12.2', hhRef:'12.2–13', backSeamCm:95, group:'pony', kidLabel:'Pony'},
  {inches:60, feet:`5'0"`, cm:155, cmExact:152, hh:'12.2–13.2', hhRef:'13–13.2', backSeamCm:105, group:'pony', kidLabel:'Show pony'},
  {inches:63, feet:`5'3"`, cm:160, cmExact:160, hh:'13.2–14.0', hhRef:'13.2–14', backSeamCm:115, group:'pony', kidLabel:'Big pony'},
  {inches:66, feet:`5'6"`, cm:170, cmExact:168, hh:'14.0–14.2', hhRef:'14–14.2', backSeamCm:120, group:'either'},
  {inches:69, feet:`5'9"`, cm:175, cmExact:175, hh:'14.2–15.2', hhRef:'14.2–15.2', backSeamCm:125, group:'horse'},
  {inches:72, feet:`6'0"`, cm:185, cmExact:183, hh:'15.2–16.0', hhRef:'15.2–16', backSeamCm:135, group:'horse'},
  {inches:75, feet:`6'3"`, cm:190, cmExact:191, hh:'16.0–16.2', hhRef:'16–16.2', backSeamCm:140, group:'horse'},
  {inches:78, feet:`6'6"`, cm:200, cmExact:198, hh:'16.2–16.3', hhRef:'16.2–17', backSeamCm:150, group:'large'},
  {inches:81, feet:`6'9"`, cm:205, cmExact:206, hh:'16.3–17.0', hhRef:'16.2–17', backSeamCm:155, group:'large'},
  {inches:84, feet:`7'0"`, cm:215, cmExact:213, hh:'17.0–17.2', hhRef:'16.2–17', backSeamCm:160, group:'large'},
  {inches:87, feet:`7'3"`, cm:220, cmExact:221, hh:'17.2–18.0', hhRef:'16.2–17', backSeamCm:165, group:'large'}
];
// Extra mini / Shetland sizes, shown only in the kids rug studio. Rounded cm labels follow the same 5-step style as the adult chart; hh ranges are a starting point only.
export const kidsRugExtraSizes = [
  {inches:36, feet:`3'0"`, cm:90, cmExact:91, hh:'8.2–9.0', hhRef:'', backSeamCm:55, group:'mini', kidLabel:'Mini'},
  {inches:39, feet:`3'3"`, cm:100, cmExact:99, hh:'9.0–9.2', hhRef:'', backSeamCm:65, group:'mini', kidLabel:'Mini'},
  {inches:42, feet:`3'6"`, cm:105, cmExact:107, hh:'9.2–10.0', hhRef:'', backSeamCm:70, group:'mini', kidLabel:'Small Shetland'},
  {inches:45, feet:`3'9"`, cm:115, cmExact:114, hh:'10.0–10.1', hhRef:'', backSeamCm:72, group:'mini', kidLabel:'Shetland'}
];
export function kidsRugSizes() { return [...kidsRugExtraSizes, ...rugSizes.filter(s => s.inches <= 63)]; }
export const rugBodyColours = {
  Midnight:{hex:'#223656', placeholder:true},
  Forest:  {hex:'#2f5a45', placeholder:true},
  Burgundy:{hex:'#7a2f45', placeholder:true},
  Charcoal:{hex:'#3d3f43', placeholder:true},
  Teal:    {hex:'#1f7a80', placeholder:true},
  Cream:   {hex:'#e6dec5', placeholder:true}
};
export function rugBodyHex(name) { return rugBodyColours[name]?.hex || rugBodyColours.Forest.hex; }
export const rugZones = ['Hip','Shoulder','Neck'];
export const rugBindings = ['Classic','Piped'];
export const rugSteps = ['Rug type','Horse size','Warmth & neck','Body colour','Binding & trim','Embroidery','Complete your set','Review your rug'];
export const kidsRugSteps = ["Pick your pony's rug!","How big is your pony?","Cosy level","Pick a colour!","Pick the edge!","Make it yours!","Matching friends","Ta-da! Your rug is ready!"];
export const rugNecks = {none:'No neck cover', attached:'Attached neck cover', detachable:'Detachable neck cover'};
export const kidsRugNecks = {none:'No neck', attached:'Neck attached', detachable:'Neck that comes off'};
export function rugSizeByInches(inches, list=rugSizes) { return list.find(s => s.inches === inches) || list[0]; }
export function formatRugSize(size) { return `${size.feet} · ${size.cm} cm`; }
export function defaultRugFabric(type) { return rugTypes[type]?.fabrics[0] || 'Waterproof ripstop'; }
export function freshRugSet() { return {pad:false, bonnet:false, boots:false}; }
export function freshRug() {
  return {version:1, type:'turnout', size:75, fill:200, neck:'none', fabric:'Waterproof ripstop',
          body:'Forest', trim:'Chestnut', binding:'Classic', quilt:'Diamond',
          items:[], matched:null, set:freshRugSet(), audience:'adult'};
}
export function freshKidsRug() {
  const d = freshRug();
  d.audience = 'kids';
  d.size = 48;
  d.fill = 100;
  return d;
}
export function rugNameLimit() { return 14; }
export function normaliseRug(value, {kids=false}={}) {
  if (!value || typeof value !== 'object') return null;
  const type = rugTypes[value.type] ? value.type : null;
  if (!type) return null;
  const sizes = kids || value.audience === 'kids' ? kidsRugSizes() : rugSizes;
  const sizeRow = sizes.find(s => s.inches === Number(value.size));
  if (!sizeRow) return null;
  if (!Object.hasOwn(rugBodyColours, value.body) || !Object.hasOwn(trims, value.trim)) return null;
  if (!rugBindings.includes(value.binding === 'Classic binding' ? 'Classic' : value.binding === 'Piped binding' ? 'Piped' : value.binding)) return null;
  if (!rugTypes[type].necks.includes(value.neck)) return null;
  if (rugTypes[type].fills.length) {
    if (!rugTypes[type].fills.includes(Number(value.fill))) return null;
  }
  const fabric = rugTypes[type].fabrics.includes(value.fabric) ? value.fabric : defaultRugFabric(type);
  const binding = value.binding === 'Classic binding' ? 'Classic' : value.binding === 'Piped binding' ? 'Piped' : value.binding;
  const quilt = quilts.includes(value.quilt) ? value.quilt : 'Diamond';
  const design = freshRug();
  design.audience = (kids || value.audience === 'kids') ? 'kids' : 'adult';
  Object.assign(design, {type, size:sizeRow.inches, fill: rugTypes[type].fills.length ? Number(value.fill) : null, neck:value.neck, fabric, body:value.body, trim:value.trim, binding, quilt});
  if (value.set && typeof value.set === 'object') for (const key of ['pad','bonnet','boots']) design.set[key] = value.set[key] === true;
  if (value.matched && typeof value.matched === 'object') {
    design.matched = {
      padSummary: typeof value.matched.padSummary === 'string' ? value.matched.padSummary.slice(0, 160) : '',
      padSnapshot: value.matched.padSnapshot && typeof value.matched.padSnapshot === 'object' ? value.matched.padSnapshot : null,
      taken: Array.isArray(value.matched.taken) ? value.matched.taken.filter(t => ['trim','binding','items','body','quilt'].includes(t)) : []
    };
  }
  if (!Array.isArray(value.items)) return null;
  for (const item of value.items) {
    if (!item || !rugZones.includes(item.zone)) return null;
    if (item.zone === 'Neck' && design.neck === 'none') continue;
    const copy = {kind:item.kind, zone:item.zone};
    if (item.kind === 'name' && typeof item.text === 'string' && Object.hasOwn(fonts, item.font) && Object.hasOwn(threads, item.thread)) {
      Object.assign(copy, {text:item.text.slice(0, rugNameLimit()), font:item.font, thread:item.thread});
    } else if (item.kind === 'motif' && (motifs.includes(item.motif) || stickers.includes(item.motif))) {
      if (motifs.includes(item.motif)) copy.motif = item.motif;
      else { copy.kind = 'sticker'; copy.sticker = item.motif; }
    } else if (item.kind === 'sticker' && typeof item.sticker === 'string') copy.sticker = item.sticker.slice(0, 40);
    else if (item.kind === 'logo' && typeof item.src === 'string' && /^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(item.src) && Number.isFinite(item.ratio) && item.ratio > 0) {
      Object.assign(copy, {src:item.src, ratio:item.ratio});
    } else return null;
    design.items.push(copy);
  }
  return design;
}
export function rugLine(d) {
  const type = rugTypes[d.type];
  const size = rugSizeByInches(d.size, d.audience==='kids' ? kidsRugSizes() : rugSizes);
  const fill = type.fills.length && d.fill != null ? `, ${d.fill} g fill` : '';
  const neck = d.neck && d.neck !== 'none' ? `, ${rugNecks[d.neck].toLowerCase()}` : '';
  const fabric = type.fabricFixed ? '' : ` · ${d.fabric}`;
  const quilt = type.quilt ? ` · ${d.quilt} quilting` : '';
  const art = (d.items||[]).map(item => {
    if (item.kind==='name') return `“${item.text}” (${item.font}, ${item.thread} thread) on the ${item.zone.toLowerCase()}`;
    if (item.kind==='motif') return `${item.motif} on the ${item.zone.toLowerCase()}`;
    if (item.kind==='sticker') return `${item.sticker} on the ${item.zone.toLowerCase()}`;
    return `custom logo on the ${item.zone.toLowerCase()}`;
  });
  const match = d.matched?.padSummary ? ` · Matched to: ${d.matched.padSummary}` : '';
  const setBits = ['pad','bonnet','boots'].filter(k=>d.set?.[k]).map(k=>k==='pad'?'matching saddle pad':k==='bonnet'?'ear bonnet':'boots');
  const setLine = setBits.length ? ` · Matching set: ${setBits.join(', ')}` : '';
  return `${d.body} ${type.label.toLowerCase()}, ${size.feet} (${size.cm} cm)${fill}${neck}${fabric} · ${d.binding} binding, ${d.trim} trim${quilt}${art.length?' · Embroidery: '+art.join('; '):''}${match}${setLine}`;
}
