const baiduTongji = () => {
  window._hmt = window._hmt || [];
  let sc;
  (function () {
    if ((sc = document.getElementById("baiduStatistics"))) {
      sc.parentNode.removeChild(sc);
    }
    let hm = document.createElement("script");
    hm.src = "https://hm.baidu.com/hm.js?fc5f162e47ac7e7d9e8d9a81bf4a4120";
    hm.id = "baiduStatistics";
    let s = document.getElementsByTagName("script")[0];
    s.parentNode.insertBefore(hm, s);
  })();
};

export { baiduTongji };
