'use strict';
const playIcons=(()=>{
 const shapes={
  "long": "<rect x=\"4\" y=\"12\" width=\"56\" height=\"16\" rx=\"4\" fill=\"#e5ac68\"/><path d=\"M9 17h23m8 0h15M12 23h36\" stroke=\"#a36a43\"/><path d=\"M8 9v22m48-22v22\" stroke=\"#57726d\" stroke-dasharray=\"2 4\" opacity=\".55\"/>",
  "pier": "<path d=\"M22 7h20l4 24H18z\" fill=\"#a9a79b\"/><path d=\"M20 19h24M31 8v11m5 0v11\" stroke=\"#f4e7d3\"/><path d=\"M11 36q6-4 12 0t12 0t12 0t9 0\" stroke=\"#6899ab\" fill=\"none\"/>",
  "left": "<rect x=\"5\" y=\"12\" width=\"26\" height=\"16\" rx=\"3\" fill=\"#e5ac68\"/><path d=\"M9 17h17m-14 6h14\" stroke=\"#a36a43\"/><rect x=\"34\" y=\"13\" width=\"25\" height=\"14\" rx=\"3\" fill=\"none\" stroke=\"#846f5a\" stroke-dasharray=\"3 4\"/>",
  "right": "<rect x=\"5\" y=\"13\" width=\"25\" height=\"14\" rx=\"3\" fill=\"none\" stroke=\"#846f5a\" stroke-dasharray=\"3 4\"/><rect x=\"33\" y=\"12\" width=\"26\" height=\"16\" rx=\"3\" fill=\"#e5ac68\"/><path d=\"M39 17h15m-12 6h12\" stroke=\"#a36a43\"/>",
  "sling": "<path d='M8 34V5M56 34V5M8 8Q32 32 56 8M20 18v12M32 22v8M44 18v12' stroke='#6d8d87' stroke-width='3' fill='none'/><path d='M8 30H56' stroke='#d49b63' stroke-width='5'/>",
  "car": "<path d=\"M7 24v-8h13l6-8h20l8 10 5 2v9H7z\" fill=\"#e6ac56\"/><path d=\"M28 12h15l5 7H24z\" fill=\"#dce8dd\"/><circle cx=\"18\" cy=\"30\" r=\"6\" fill=\"#42625d\"/><circle cx=\"48\" cy=\"30\" r=\"6\" fill=\"#42625d\"/>",
  "bottle": "<path d=\"M26 4h12v10l7 8v12q0 3-4 3H23q-4 0-4-3V22l7-8z\" fill=\"#77af99\"/><path d=\"M22 27q10-4 20 0v6H22z\" fill=\"#c9e4cf\" stroke=\"none\"/><path d=\"M25 5h14\" stroke=\"#ce8f61\" stroke-width=\"4\"/>",
  "box": "<rect x=\"12\" y=\"12\" width=\"40\" height=\"24\" rx=\"3\" fill=\"#cc9258\"/><path d=\"M12 18h40m-34 6h19m-16 6h22\" fill=\"none\" stroke=\"#805437\"/><path d=\"M44 4L31 16\" stroke=\"#efd18c\" stroke-width=\"4\"/>",
  "bell": "<path d=\"M19 28l4-5V15a9 9 0 0118 0v8l4 5z\" fill=\"#f8cb65\"/><path d=\"M17 28h30\" stroke=\"#a96c43\"/><circle cx=\"32\" cy=\"33\" r=\"4\" fill=\"#bd7760\"/><path d=\"M14 16l-5-4m41 4l5-4\" fill=\"none\" stroke=\"#b87958\"/>",
  "basin": "<ellipse cx=\"32\" cy=\"14\" rx=\"23\" ry=\"7\" fill=\"#bfd1d7\"/><path d=\"M9 14l8 17q2 4 15 4t15-4l8-17q-4 7-23 7T9 14z\" fill=\"#829da8\"/><path d=\"M20 26q6 4 17 3\" fill=\"none\" stroke=\"#d4e3dc\"/>",
  "book": "<path d=\"M32 14q-11-8-25-6v23q15-2 25 6 10-8 25-6V8q-14-2-25 6z\" fill=\"#f5d39a\"/><path d=\"M32 14v23M12 16l12 2m-12 5l12 2m16-7l12-2m-12 9l12-2\" fill=\"none\" stroke=\"#976a4c\"/>",
  "back": "<path d=\"M29 7L12 21l17 14v-9h23V16H29z\" fill=\"#78a291\"/>",
  "house": "<path d=\"M11 19L32 5l21 14-5 6-16-11-16 11z\" fill=\"#cf8d77\"/><path d=\"M17 24l15-10 15 10v12H17z\" fill=\"#f7d493\"/><path d=\"M28 35V24h8v11\" fill=\"#a97459\"/>",
  "speaker": "<path d=\"M12 15h11l11-8v27l-11-8H12z\" fill=\"#f0c175\"/><path d=\"M41 13q11 8 0 16m5-23q18 15 0 30\" fill=\"none\" stroke=\"#54756a\"/>",
  "music": "<path d=\"M27 29V10l19-5v19m-19-6l19-5\" fill=\"none\" stroke=\"#47786f\" stroke-width=\"4\"/><ellipse cx=\"21\" cy=\"30\" rx=\"7\" ry=\"5\" fill=\"#db9d64\"/><ellipse cx=\"40\" cy=\"25\" rx=\"7\" ry=\"5\" fill=\"#db9d64\"/>",
  "party": "<path d=\"M8 8q24 15 48 0M13 11l8 18 11-14 11 14 8-18\" fill=\"none\" stroke=\"#9d7255\"/><path d=\"M13 11l8 18 9-13z\" fill=\"#e8a37d\"/><path d=\"M34 16l9 13 8-18z\" fill=\"#77aa91\"/><path d=\"M24 34h16\" stroke=\"#edc274\" stroke-width=\"4\"/>",
  "cup": "<path d='M16 12h27l-4 20H21z' fill='#b2cdc1'/><path d='M43 16q15-4 11 6-2 5-12 4M18 30q14 6 24 0' fill='none' stroke='#577971' stroke-width='3'/><path d='M18 15h23' stroke='#fff1d5' stroke-width='3'/>",
 "drum": "<ellipse cx='32' cy='12' rx='20' ry='8' fill='#f6d79c'/><path d='M12 12v17q20 16 40 0V12q-20 16-40 0z' fill='#d88f76'/><path d='M13 20l9 13 10-12 10 12 9-13' fill='none' stroke='#f6dbad' stroke-width='3'/>",
 "chimes": "<path d='M32 4v5M13 12h38M18 13v13m9-13v18m10-18v14m9-14v20' fill='none' stroke='#7d7965' stroke-width='2'/><path d='M18 24v9m9-7v11m10-15v10m9-4v10' fill='none' stroke='#78a69e' stroke-width='5'/>",
 "block": "<path d='M10 24l45 1-2 8-42-1z' fill='#96624b'/><path d='M15 12v18m9-15v15m9-13v13m9-11v11m9-9v9' fill='none' stroke='#d6a56e' stroke-width='6'/><path d='M49 5l-11 12' stroke='#626c53' stroke-width='3'/>",
 "again": "<path d=\"M49 15a17 17 0 10-1 14\" fill=\"none\" stroke=\"#628d7e\" stroke-width=\"5\"/><path d=\"M49 4v13H36z\" fill=\"#dba169\"/>"
};
 const action={begin:'book',resume:'car',directBand:'music',gameBridge:'car',test:'car',back:'back',gameBand:'music',againBridge:'again',startBand:'music',returnSong:'party',resetBand:'again',playSong:'speaker',againBand:'again',againHome:'house',read:'speaker'};
 const picture=id=>'<svg class="play-icon" viewBox="0 0 64 42" aria-hidden="true" focusable="false"><g stroke="#435b55" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(shapes[id]||'')+'</g></svg>';
 return {picture,action};
})();
