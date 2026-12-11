// 12306 ad response: kokoryh/Script, js/12306.js (retrieved 2026-12-11).
// Original: https://raw.githubusercontent.com/kokoryh/Script/master/js/12306.js
// Local change: only argument=false bypasses; default/true keeps original responses.
(function () {
  if (typeof $argument !== "undefined" && String($argument).trim().toLowerCase() === "false") {
    $done({});
    return;
  }
  let result;
  const request = JSON.parse($request.body);
  if (request.placementNo === "0007") {
    result = '{"materialsList":[{"billMaterialsId":"255","filePath":"h","creativeType":1}],"advertParam":{"skipTime":1}}';
  } else if (request.placementNo === "G0054") {
    result = '{"code":"00","materialsList":[{}]}';
  } else {
    result = '{"code":"00","message":"无广告返回"}';
  }
  if (typeof $task !== "undefined") {
    $done({body: result});
  } else {
    $done({response: {body: result}});
  }
})();
