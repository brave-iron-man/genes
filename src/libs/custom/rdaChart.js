import * as d3 from 'd3';

const rdaChart = (options = {}) => {
  // 获取标签样式
  function getSvgTextStyle({
    text = '',
    fontSize = 14,
    fontFamily = 'Arial',
    fontWeight = 'normal',
  } = {}) {
    const svg = d3
      .select('body')
      .append('svg')
      .attr('class', 'get-svg-text-style');

    const textStyle = svg
      .append('text')
      .text(text)
      .attr('font-size', fontSize)
      .attr('font-family', fontFamily)
      .attr('font-weight', fontWeight)
      .node()
      .getBBox();

    svg.remove();

    return {
      width: textStyle.width,
      height: textStyle.height,
    };
  }

  // 获取线性坐标轴宽高
  function getSvgLinearAxisStyle({
    fontSize = 20,
    orient = 'bottom',
    fontFamily = 'Arial',
    fontWeight = 'normal',
    rotate = 0,
    domain = [0, 9],
    range = [0, 200],
  } = {}) {
    let axis;
    let svg = d3
      .select('body')
      .append('svg')
      .attr('width', 200)
      .attr('height', 100)
      .attr('transform', 'translate(300, 200)')
      .attr('class', 'get-svg-axis-style');

    let scale = d3.scaleLinear().domain(domain).range(range);
    if (orient === 'bottom' || orient === 'top') {
      axis = d3.axisBottom(scale);
    } else {
      axis = d3.axisLeft(scale);
    }

    let axisStyle = svg
      .append('g')
      .call(axis)
      .call((g) => {
        g.selectAll('text')
          .attr('fill', '#555')
          .attr('font-size', fontSize)
          .attr('font-family', fontFamily)
          .attr('font-weight', fontWeight)
          .attr(
            'tmpY',
            g.select('text').attr('tmpY') || g.select('text').attr('dy')
          )
          .attr(
            'dy',
            rotate > 70 && rotate <= 90
              ? '0.35em'
              : rotate >= -90 && rotate < -70
              ? '0.4em'
              : g.select('text').attr('tmpY')
          )
          .attr(
            'text-anchor',
            orient === 'left'
              ? 'end'
              : rotate
              ? rotate > 0
                ? 'start'
                : 'end'
              : 'middle'
          )
          .attr(
            'transform',
            `translate(0, 0) ${
              rotate ? `rotate(${rotate} 0 ${g.select('text').attr('y')})` : ''
            }`
          );
      })
      .node()
      .getBBox();

    svg.remove();
    return {
      width: axisStyle.width,
      height: axisStyle.height,
    };
  }

  const symbolZoomTimes = 10;
  const symbolZoomTimesHover = 15;
  // 散点类型
  const symbolTypes = {
    circle: d3.symbolCircle,
    cross: d3.symbolCross,
    diamond: d3.symbolDiamond,
    square: d3.symbolSquare,
    star: d3.symbolStar,
    triangle: d3.symbolTriangle,
    wye: d3.symbolWye,
  };

  // 线条样式
  const lineShapes = {
    point: '2 2',
    straigh_line: '0',
    dash_dot: '10 10 2 2',
    long_dash: '20 10 2 2',
    short_straight_line: '10 10',
  };
  let legendSelected = false;
  // 选择器类名
  const classList = [
    '.svg-groups-hull-group',
    '.svg-groups-ellipse-group',
    '.svg-groups-line-group',
    '.svg-groups-scatter-group',
    '.svg-groups-label-group',
  ];

  // 图例鼠标移入移出事件
  function legendMouse(type, index, data = []) {
    data.forEach((item, i) => {
      let opacity = type === 'mouseout' ? 1 : index == i ? 1 : 0.3;
      let fontWeight =
        type === 'mouseout' ? 'normal' : index == i ? 'bold' : 'normal';
      d3.select(`.svg-legend-label-item${i}`).attr('font-weight', fontWeight);
      classList.forEach((subItem) => {
        d3.selectAll(subItem + i).attr('opacity', opacity);
      });
    });
  }

  // 图例图表点击事件
  function legendClick(index, color = '') {
    legendSelected = !legendSelected;
    d3.select(`.svg-legend-label-item${index}`).attr(
      'fill',
      legendSelected ? '#ccc' : '#000'
    );
    d3.select(`.svg-legend-path-item${index}`).attr(
      'fill',
      legendSelected ? '#ccc' : color
    );
    classList.forEach((item) => {
      d3.selectAll(item + index).attr(
        'visibility',
        legendSelected ? 'hidden' : 'visible'
      );
    });
  }

  // 拖拽事件
  function dragChange() {
    let mouseX = 0;
    let mouseY = 0;
    return d3
      .drag()
      .on('start', function (d, i) {
        mouseX = d3.event.x;
        mouseY = d3.event.y;
      })
      .on('drag', function (d, i) {
        let dx = d3.event.x - mouseX;
        let dy = d3.event.y - mouseY;
        let x = Number(d3.select(this).attr('x'));
        let y = Number(d3.select(this).attr('y'));
        mouseX = d3.event.x;
        mouseY = d3.event.y;
        d3.select(this)
          .attr('x', x + dx)
          .attr('y', y + dy);
      });

    // d3.js-7.8.4
    // return d3
    //   .drag()
    //   .on("start", function (d, i, e) {
    //     console.log(d, i, e);
    //     mouseX = e.sourceEvent.x;
    //     mouseY = e.sourceEvent.y;
    //   })
    //   .on("drag", function (e, d, i) {
    //     let dx = e.sourceEvent.x - mouseX;
    //     let dy = e.sourceEvent.y - mouseY;
    //     let x = Number(d3.select(this).attr("x"));
    //     let y = Number(d3.select(this).attr("y"));
    //     mouseX = e.sourceEvent.x;
    //     mouseY = e.sourceEvent.y;
    //     d3.select(this)
    //       .attr("x", x + dx)
    //       .attr("y", y + dy);
    //   })
  }

  const {
    container = '#pca-container',

    top = 20,
    left = 20,
    right = 10,
    bottom = 15,
    data = {
      var: {
        x: 19.3,
        y: 12.6,
      },
      domain: {
        x: {
          type: 'linear',
          value: [-65.4224475270903, 81.0861090560268],
        },
        y: {
          type: 'linear',
          value: [-60.8947030638994, 66.9147334110745],
        },
      },
      groups: [
        {
          group: 'A',
          data: {
            scatter: [
              {
                label: 'A1',
                x: -23.6385882527993,
                y: 35.6438022321598,
              },
              {
                label: 'A2',
                x: -50.3705428833096,
                y: -6.86287113548378,
              },
              {
                label: 'A3',
                x: -37.9055853540171,
                y: 24.2409643165333,
              },
              {
                label: 'A4',
                x: -61.5830415319357,
                y: 2.52124011231597,
              },
              {
                label: 'A5',
                x: -63.3287716112164,
                y: 7.62403564606508,
              },
              {
                label: 'A6',
                x: -65.4224475270903,
                y: -44.6064259767319,
              },
              {
                label: 'A7',
                x: 2.09522520775608,
                y: -22.6868396418408,
              },
              {
                label: 'A8',
                x: 32.4247435865595,
                y: -55.6553518142751,
              },
              {
                label: 'A9',
                x: 2.55484391375838,
                y: -60.8947030638994,
              },
              {
                label: 'A10',
                x: -7.77741857978416,
                y: -25.0108743236503,
              },
            ],
          },
          centroids: {
            x: -27.295158303207863,
            y: -14.568702364880712,
          },
          ellipse: [
            {
              x: 62.0914740616406,
              y: -60.4867597528324,
            },
            {
              x: 61.9171145234005,
              y: -56.0615707427258,
            },
            {
              x: 61.3947104718613,
              y: -51.4705057922164,
            },
            {
              x: 60.5262829868124,
              y: -46.7313268397046,
            },
            {
              x: 59.3151918454866,
              y: -41.8623688478905,
            },
            {
              x: 57.7661225242343,
              y: -36.8824688693658,
            },
            {
              x: 55.8850680713261,
              y: -31.8108931697163,
            },
            {
              x: 53.6793059210133,
              y: -26.667262690083,
            },
            {
              x: 51.157369738548,
              y: -21.4714771375531,
            },
            {
              x: 48.3290164050908,
              y: -16.2436379970586,
            },
            {
              x: 45.2051882702327,
              y: -11.0039707626365,
            },
            {
              x: 41.7979708181701,
              y: -5.77274668892143,
            },
            {
              x: 38.1205459113143,
              y: -0.570204365599304,
            },
            {
              x: 34.1871407922272,
              y: 4.58352858176419,
            },
            {
              x: 30.0129730411829,
              y: 9.66851336159689,
            },
            {
              x: 25.6141917023062,
              y: 14.6650771556314,
            },
            {
              x: 21.0078148060586,
              y: 19.5538892292169,
            },
            {
              x: 16.2116635297836,
              y: 24.3160357181765,
            },
            {
              x: 11.2442932510343,
              y: 28.9330928028732,
            },
            {
              x: 6.12492176042214,
              y: 33.3871979863891,
            },
            {
              x: 0.873354911718444,
              y: 37.6611192010556,
            },
            {
              x: -4.49009000314634,
              y: 41.7383214759758,
            },
            {
              x: -9.94466285773793,
              y: 45.6030309076147,
            },
            {
              x: -15.4692609693265,
              y: 49.2402956859675,
            },
            {
              x: -21.0425107410664,
              y: 52.6360439402079,
            },
            {
              x: -26.6428503522903,
              y: 55.7771381800229,
            },
            {
              x: -32.2486131770047,
              y: 58.65142612201,
            },
            {
              x: -37.8381116078565,
              y: 61.2477877045016,
            },
            {
              x: -43.3897209612729,
              y: 63.5561781089229,
            },
            {
              x: -48.8819631391612,
              y: 65.5676666212436,
            },
            {
              x: -54.2935897234973,
              y: 67.2744711831759,
            },
            {
              x: -59.6036641823281,
              y: 68.6699884994457,
            },
            {
              x: -64.7916428691457,
              y: 69.7488195846596,
            },
            {
              x: -69.8374545022646,
              y: 70.5067906509305,
            },
            {
              x: -74.7215778167121,
              y: 70.9409692554517,
            },
            {
              x: -79.4251170882094,
              y: 71.0496756455492,
            },
            {
              x: -83.9298752370584,
              y: 70.8324892573176,
            },
            {
              x: -88.2184242291081,
              y: 70.2902503427008,
            },
            {
              x: -92.2741725014324,
              y: 69.4250567187204,
            },
            {
              x: -96.0814291518645,
              y: 68.2402556514286,
            },
            {
              x: -99.6254646440491,
              y: 66.740430905987,
            },
            {
              x: -102.892567793157,
              y: 64.9313850129689,
            },
            {
              x: -105.870098811794,
              y: 62.820116819496,
            },
            {
              x: -108.546538210887,
              y: 60.4147944120589,
            },
            {
              x: -110.911531366345,
              y: 57.7247235157766,
            },
            {
              x: -112.955928579089,
              y: 54.7603114923544,
            },
            {
              x: -114.671820473464,
              y: 51.5330270760229,
            },
            {
              x: -116.052568597071,
              y: 48.0553560032335,
            },
            {
              x: -117.092831103653,
              y: 44.3407527077693,
            },
            {
              x: -117.788583419663,
              y: 40.403588268155,
            },
            {
              x: -118.137133814551,
              y: 36.2590948087455,
            },
            {
              x: -118.137133814551,
              y: 31.9233065695963,
            },
            {
              x: -117.788583419663,
              y: 27.4129978731031,
            },
            {
              x: -117.092831103653,
              y: 22.7456182274079,
            },
            {
              x: -116.052568597071,
              y: 17.939224817641,
            },
            {
              x: -114.671820473464,
              y: 13.0124126461802,
            },
            {
              x: -112.955928579089,
              y: 7.98424259219912,
            },
            {
              x: -110.911531366345,
              y: 2.87416766882799,
            },
            {
              x: -108.546538210887,
              y: -2.29804223677452,
            },
            {
              x: -105.870098811794,
              y: -7.51237684927428,
            },
            {
              x: -102.892567793157,
              y: -12.7486629210297,
            },
            {
              x: -99.6254646440491,
              y: -17.9866422784677,
            },
            {
              x: -96.0814291518646,
              y: -23.2060501970218,
            },
            {
              x: -92.2741725014324,
              y: -28.386693801415,
            },
            {
              x: -88.2184242291081,
              y: -33.5085301879707,
            },
            {
              x: -83.9298752370585,
              y: -38.5517439667144,
            },
            {
              x: -79.4251170882094,
              y: -43.496823923267,
            },
            {
              x: -74.7215778167121,
              y: -48.3246385039431,
            },
            {
              x: -69.8374545022646,
              y: -53.0165098320164,
            },
            {
              x: -64.7916428691457,
              y: -57.554285968795,
            },
            {
              x: -59.6036641823282,
              y: -61.9204111399469,
            },
            {
              x: -54.2935897234973,
              y: -66.0979936553797,
            },
            {
              x: -48.8819631391612,
              y: -70.0708712599083,
            },
            {
              x: -43.389720961273,
              y: -73.8236736618807,
            },
            {
              x: -37.8381116078565,
              y: -77.3418819978499,
            },
            {
              x: -32.2486131770047,
              y: -80.6118850032366,
            },
            {
              x: -26.6428503522903,
              y: -83.6210316716671,
            },
            {
              x: -21.0425107410664,
              y: -86.3576801992599,
            },
            {
              x: -15.4692609693265,
              y: -88.8112430245026,
            },
            {
              x: -9.94466285773795,
              y: -90.9722277894712,
            },
            {
              x: -4.4900900031464,
              y: -92.8322740639183,
            },
            {
              x: 0.873354911718401,
              y: -94.3841856901543,
            },
            {
              x: 6.12492176042206,
              y: -95.6219586235825,
            },
            {
              x: 11.2442932510343,
              y: -96.5408041611824,
            },
            {
              x: 16.2116635297835,
              y: -97.1371674680704,
            },
            {
              x: 21.0078148060586,
              y: -97.408741330466,
            },
            {
              x: 25.6141917023062,
              y: -97.3544750818536,
            },
            {
              x: 30.0129730411828,
              y: -96.9745786678067,
            },
            {
              x: 34.1871407922272,
              y: -96.27052183375,
            },
            {
              x: 38.1205459113144,
              y: -95.2450284387993,
            },
            {
              x: 41.79797081817,
              y: -93.90206591768,
            },
            {
              x: 45.2051882702327,
              y: -92.2468299314926,
            },
            {
              x: 48.3290164050908,
              y: -90.2857242667098,
            },
            {
              x: 51.1573697385479,
              y: -88.0263360601701,
            },
            {
              x: 53.6793059210133,
              y: -85.4774064459194,
            },
            {
              x: 55.8850680713261,
              y: -82.6487967374622,
            },
            {
              x: 57.7661225242343,
              y: -79.5514502762542,
            },
            {
              x: 59.3151918454866,
              y: -76.1973500940412,
            },
            {
              x: 60.5262829868124,
              y: -72.5994725528364,
            },
            {
              x: 61.3947104718613,
              y: -68.7717371418972,
            },
            {
              x: 61.9171145234005,
              y: -64.7289526259253,
            },
            {
              x: 62.0914740616406,
              y: -60.4867597528325,
            },
          ],
          hull: [
            {
              x: 32.4247435865595,
              y: -55.6553518142751,
            },
            {
              x: -23.6385882527993,
              y: 35.6438022321598,
            },
            {
              x: -63.3287716112164,
              y: 7.62403564606508,
            },
            {
              x: -65.4224475270903,
              y: -44.6064259767319,
            },
            {
              x: 2.55484391375838,
              y: -60.8947030638994,
            },
          ],
        },
        {
          group: 'B',
          data: {
            scatter: [
              {
                label: 'B1',
                x: -22.6099113715976,
                y: 30.8856042212593,
              },
              {
                label: 'B2',
                x: 73.9086232186139,
                y: -3.00598578733572,
              },
              {
                label: 'B3',
                x: 78.3618481889636,
                y: 2.30817834274763,
              },
              {
                label: 'B4',
                x: 26.5851369898705,
                y: 39.2361381549979,
              },
              {
                label: 'B5',
                x: 81.0861090560268,
                y: -9.34966950413275,
              },
              {
                label: 'B6',
                x: -29.9163109971192,
                y: 1.45944526751402,
              },
              {
                label: 'B7',
                x: -9.17350582764113,
                y: 24.9678407372272,
              },
              {
                label: 'B8',
                x: 25.2099523547344,
                y: 52.5691871609068,
              },
              {
                label: 'B9',
                x: 26.2206418309007,
                y: 66.9147334110745,
              },
              {
                label: 'B10',
                x: 23.2789995893266,
                y: -60.2984483554518,
              },
            ],
          },
          centroids: {
            x: 27.29515830320786,
            y: 14.56870236488071,
          },
          ellipse: [
            {
              x: 139.774426519511,
              y: -7.27295858032705,
            },
            {
              x: 139.557831677477,
              y: -1.8822879746803,
            },
            {
              x: 138.908885114741,
              y: 3.58892154668535,
            },
            {
              x: 137.830097479486,
              y: 9.11950293700826,
            },
            {
              x: 136.3256423915,
              y: 14.6880594512997,
            },
            {
              x: 134.401340295251,
              y: 20.2730474261938,
            },
            {
              x: 132.064635941722,
              y: 25.8528596281956,
            },
            {
              x: 129.324569586111,
              y: 31.4059088478699,
            },
            {
              x: 126.191742012842,
              y: 36.910711416561,
            },
            {
              x: 122.678273523192,
              y: 42.3459703225333,
            },
            {
              x: 118.797757044195,
              y: 47.690657604972,
            },
            {
              x: 114.565205540251,
              y: 52.9240957070788,
            },
            {
              x: 109.996993930884,
              y: 58.0260374735217,
            },
            {
              x: 105.110795739356,
              y: 62.9767444827465,
            },
            {
              x: 99.925514717242,
              y: 67.7570634110943,
            },
            {
              x: 94.461211709487,
              y: 72.3485001332905,
            },
            {
              x: 88.739027042893,
              y: 76.7332912726223,
            },
            {
              x: 82.7810987383025,
              y: 80.8944729239929,
            },
            {
              x: 76.6104768628959,
              y: 84.8159462839739,
            },
            {
              x: 70.2510343539597,
              y: 88.4825399339495,
            },
            {
              x: 63.72737465913,
              y: 91.8800685353865,
            },
            {
              x: 57.0647365504331,
              y: 94.9953877101544,
            },
            {
              x: 50.2888964803797,
              y: 97.8164448935703,
            },
            {
              x: 43.4260688578771,
              y: 100.33232596343,
            },
            {
              x: 36.5028046297749,
              y: 102.533297464628,
            },
            {
              x: 29.5458885604083,
              y: 104.410844266003,
            },
            {
              x: 22.5822356065492,
              y: 105.957702503725,
            },
            {
              x: 15.638786788667,
              y: 107.167887683777,
            },
            {
              x: 8.7424049613535,
              y: 108.036717834797,
            },
            {
              x: 1.91977088615803,
              y: 108.560831621715,
            },
            {
              x: -4.80271999109641,
              y: 108.738201350107,
            },
            {
              x: -11.3990596591652,
              y: 108.568140810952,
            },
            {
              x: -17.8437281613249,
              y: 108.051307935439,
            },
            {
              x: -24.1117923271283,
              y: 107.18970224956,
            },
            {
              x: -30.179002233997,
              y: 105.98665713833,
            },
            {
              x: -36.0218850254613,
              y: 104.446826949574,
            },
            {
              x: -41.6178357230814,
              y: 102.576168987153,
            },
            {
              x: -46.9452046807178,
              y: 100.381920463316,
            },
            {
              x: -51.9833813428064,
              y: 97.8725704993323,
            },
            {
              x: -56.7128739825939,
              y: 95.0578272827271,
            },
            {
              x: -61.1153851118424,
              y: 91.9485805081936,
            },
            {
              x: -65.1738822702561,
              y: 88.5568592474779,
            },
            {
              x: -68.8726639207621,
              y: 84.8957854112373,
            },
            {
              x: -72.1974201957063,
              y: 80.979522982918,
            },
            {
              x: -75.1352882589522,
              y: 76.8232232210537,
            },
            {
              x: -77.6749020696944,
              y: 72.4429660419903,
            },
            {
              x: -79.8064363554627,
              y: 67.8556978098136,
            },
            {
              x: -81.5216446241928,
              y: 63.079165774158,
            },
            {
              x: -82.8138910683014,
              y: 58.131849409546,
            },
            {
              x: -83.6781762373377,
              y: 53.0328889218912,
            },
            {
              x: -84.1111563798846,
              y: 47.8020111987594,
            },
            {
              x: -84.1111563798846,
              y: 42.4594534898737,
            },
            {
              x: -83.6781762373376,
              y: 37.0258851131259,
            },
            {
              x: -82.8138910683014,
              y: 31.5223274890019,
            },
            {
              x: -81.5216446241928,
              y: 25.9700728127884,
            },
            {
              x: -79.8064363554627,
              y: 20.3906016792069,
            },
            {
              x: -77.6749020696944,
              y: 14.8054999781652,
            },
            {
              x: -75.1352882589522,
              y: 9.23637538314242,
            },
            {
              x: -72.1974201957063,
              y: 3.70477375529861,
            },
            {
              x: -68.8726639207621,
              y: -1.76790421327676,
            },
            {
              x: -65.1738822702561,
              y: -7.16048579468508,
            },
            {
              x: -61.1153851118424,
              y: -12.4521081383896,
            },
            {
              x: -56.712873982594,
              y: -17.6222989855309,
            },
            {
              x: -51.9833813428064,
              y: -22.6510558721202,
            },
            {
              x: -46.9452046807179,
              y: -27.5189235146854,
            },
            {
              x: -41.6178357230814,
              y: -32.2070690789846,
            },
            {
              x: -36.0218850254613,
              y: -36.6973550405823,
            },
            {
              x: -30.1790022339971,
              y: -40.9724093554082,
            },
            {
              x: -24.1117923271282,
              y: -45.0156926688213,
            },
            {
              x: -17.8437281613249,
              y: -48.811562303159,
            },
            {
              x: -11.3990596591652,
              y: -52.3453327762192,
            },
            {
              x: -4.80271999109641,
              y: -55.6033326165371,
            },
            {
              x: 1.91977088615798,
              y: -58.572957255653,
            },
            {
              x: 8.74240496135348,
              y: -61.242717792739,
            },
            {
              x: 15.638786788667,
              y: -63.6022854429237,
            },
            {
              x: 22.5822356065492,
              y: -65.6425314973553,
            },
            {
              x: 29.5458885604083,
              y: -67.3555626404021,
            },
            {
              x: 36.5028046297749,
              y: -68.7347514873572,
            },
            {
              x: 43.4260688578771,
              y: -69.774762224503,
            },
            {
              x: 50.2888964803796,
              y: -70.4715712523375,
            },
            {
              x: 57.0647365504331,
              y: -70.822482752099,
            },
            {
              x: 63.72737465913,
              y: -70.8261391153656,
            },
            {
              x: 70.2510343539596,
              y: -70.4825261963781,
            },
            {
              x: 76.6104768628959,
              y: -69.7929733667674,
            },
            {
              x: 82.7810987383025,
              y: -68.7601483724737,
            },
            {
              x: 88.739027042893,
              y: -67.3880470127559,
            },
            {
              x: 94.4612117094869,
              y: -65.6819776812206,
            },
            {
              x: 99.925514717242,
              y: -63.6485408286781,
            },
            {
              x: 105.110795739356,
              y: -61.2956034272809,
            },
            {
              x: 109.996993930884,
              y: -58.6322685347364,
            },
            {
              x: 114.565205540251,
              y: -55.6688400763453,
            },
            {
              x: 118.797757044195,
              y: -52.4167829811163,
            },
            {
              x: 122.678273523192,
              y: -48.8886788261827,
            },
            {
              x: 126.191742012842,
              y: -45.0981771611252,
            },
            {
              x: 129.324569586111,
              y: -41.0599427005155,
            },
            {
              x: 132.064635941722,
              y: -36.7895985889857,
            },
            {
              x: 134.401340295251,
              y: -32.3036659583152,
            },
            {
              x: 136.3256423915,
              y: -27.6195000103828,
            },
            {
              x: 137.830097479486,
              y: -22.7552228732611,
            },
            {
              x: 138.908885114741,
              y: -17.7296534902243,
            },
            {
              x: 139.557831677477,
              y: -12.562234812912,
            },
            {
              x: 139.774426519511,
              y: -7.27295858032707,
            },
          ],
          hull: [
            {
              x: -29.9163109971192,
              y: 1.45944526751402,
            },
            {
              x: 23.2789995893266,
              y: -60.2984483554518,
            },
            {
              x: 81.0861090560268,
              y: -9.34966950413275,
            },
            {
              x: 78.3618481889636,
              y: 2.30817834274763,
            },
            {
              x: 26.2206418309007,
              y: 66.9147334110745,
            },
            {
              x: -22.6099113715976,
              y: 30.8856042212593,
            },
          ],
        },
      ],
      type: {
        scatter: true,
        hull: true,
        ellipse: true,
      },
      radial_line: false,
      factors: [
        {
          label: 'E4E6',
          x: 10,
          y: 10,
        },
        {
          label: 'EC',
          x: 20,
          y: 15,
        },
        {
          label: 'pH',
          x: 40,
          y: 25,
        },
        {
          label: 'OM',
          x: -20,
          y: -10,
        },
        {
          label: 'TN',
          x: -40,
          y: -30,
        },
      ],
      speciesList: [
        {
          label: 'UA-50',
          x: 15,
          y: 15,
        },
        {
          label: 'Desulfatinglans',
          x: 40,
          y: 20,
        },
        {
          label: 'Spirochaeta_2',
          x: 60,
          y: 15,
        },
        {
          label: 'Sva0485',
          x: -30,
          y: -15,
        },
      ],
    },

    colors = ['blue', 'green', 'red'],
    plot_type = 'scatter', // 散点：scatter，按组连线：hull，置信椭圆：ellipse
    dot_size = 10,
    opacity = 0.4,
    line_type = 'straigh_line',
    grid_enabled = false,
    border_enabled = true,
    radial_line_enabled = false,
    auxiliary_line_enabled = true,
    groupcheckedList = [
      {
        label: 'A',
        checked: true,
      },
      {
        label: 'B',
        checked: true,
      },
    ],
    groupCountSet = { A: 0, B: 0 },
    groupSymbolSet = { A: 'circle', B: 'circle' },

    scatter_label_color = '#000',
    scatter_label_font = 'Arial',
    scatter_label_size = 14,

    species_count = 0,
    species_text_font = 'Arial',
    species_text_size = 12,
    species_text_color = '#f00',
    factor_text_font = 'Arial',
    factor_text_size = 12,
    factor_text_color = '#6969f1',
    factors = [
      {
        label: 'E4E6',
        checked: true,
        x: 10,
        y: 10,
      },
      {
        label: 'EC',
        checked: true,
        x: -10,
        y: -10,
      },
      {
        label: 'pH',
        checked: true,
        x: 20,
        y: 20,
      },
      {
        label: 'OM',
        checked: true,
        x: -20,
        y: -20,
      },
      {
        label: 'TN',
        checked: true,
        x: 30,
        y: 30,
      },
    ],

    main_title = 'aaaaa',
    main_title_color = '#000',
    main_title_font = 'Arial',
    main_title_size = 14,

    x_title = 'bbbb',
    x_title_color = '#000',
    x_title_font = 'Arial',
    x_title_size = 14,

    x_text_color = '#000',
    x_text_font = 'Arial',
    x_text_size = 12,
    x_text_rotate = 0,

    y_title = 'cccc',
    y_title_color = '#000',
    y_title_font = 'Arial',
    y_title_size = 14,

    y_text_color = '#000',
    y_text_font = 'Arial',
    y_text_size = 12,

    legend_title = 'dddd',
    legend_title_color = '#000',
    legend_title_size = 14,
    legend_title_font = 'Arial',
    legend_text_color = '#000',
    legend_text_font = 'Arial',
    legend_text_size = 12,
    legend_size = 7,
  } = options;

  const box = document.querySelector(container);
  if (!box || !data.groups || !data.groups.length) return;

  const width = box.offsetWidth;
  const height = box.offsetHeight;

  // x、y作用域
  const xTmpDomain = data.domain.x.value;
  const yTmpDomain = data.domain.y.value;
  const xTmpMin = xTmpDomain[0];
  const xTmpMax = xTmpDomain[1];
  const xStep = Math.abs(xTmpMax * 0.1);
  const xMin = xTmpMin - xStep >= 0 ? -xStep : xTmpMin - xStep;
  const xMax = xTmpMax + xStep > 0 ? xTmpMax + xStep : xStep;

  const yTmpMin = yTmpDomain[0];
  const yTmpMax = yTmpDomain[1];
  const yStep = Math.abs(yTmpMax * 0.1);
  const yMin = yTmpMin - yStep >= 0 ? -yStep : yTmpMin - yStep;
  const yMax = yTmpMax + yStep > 0 ? yTmpMax + yStep : yStep;

  const xDomain = [xMin, xMax];
  const yDomain = [yMin, yMax];

  // 主标题高度
  const titleSpace = 10;
  const titleH = getSvgTextStyle({
    text: main_title,
    fontSize: main_title_size,
    fontFamily: main_title_font,
  }).height;
  const titleTotalH = main_title ? titleH + titleSpace : 0;

  // X轴及标题高度
  const xTitleSpace = 10;
  const xTitleH = getSvgTextStyle({
    text: x_title + `[${data.var.x}%]`,
    fontSize: x_title_size,
    fontFamily: x_title_font,
  }).height;

  const xTitleTotalH = xTitleH + xTitleSpace;
  const xAxisH = getSvgLinearAxisStyle({
    fontSize: x_text_size,
    fontFamily: x_text_font,
    rotate: x_text_rotate,
    domain: xDomain,
  }).height;

  // Y轴及标题高度
  const yTitleSpace = 10;
  const yTitleW = getSvgTextStyle({
    text: y_title + `[${data.var.y}%]`,
    fontSize: y_title_size,
    fontFamily: y_title_font,
  }).height;

  const yTitleTotalW = yTitleW + yTitleSpace;
  const yAxisW = getSvgLinearAxisStyle({
    fontSize: y_text_size,
    fontFamily: y_text_font,
    domain: yDomain,
    orient: 'left',
  }).width;

  // 图例标题
  const legendTitleSpace = 10;
  const legendTitleStyle = getSvgTextStyle({
    text: legend_title,
    fontSize: legend_title_size,
    fontFamily: legend_title_font,
  });
  const legendTitleW = legendTitleStyle.width;
  const legendTitleH = legendTitleStyle.height;

  // 图例宽、高、间距等
  const legendList = [];
  data.groups.map((item) => {
    legendList.push({
      label: item.group,
      ...getSvgTextStyle({
        text: item.group,
        fontSize: legend_text_size,
        fontFamily: legend_text_font,
      }),
    });
  });

  const legendLeftSpace = 15;
  const legendLabelSpace = 5;
  const legendBottomSpace = 2;
  const legendRightSpace = 10;
  const legendLabelH =
    legendList[0].height > legend_size * 2
      ? legendList[0].height
      : legend_size * 2;
  const legendLabelW = d3.max(legendList, (d) => d.width);
  const legendEachH = legendLabelH + legendBottomSpace;
  const legendEachW =
    legendLabelW + legend_size * 2 + legendLabelSpace + legendRightSpace;

  const chartHeight =
    height - top - bottom - titleTotalH - xTitleTotalH - xAxisH;
  const legendStep = Math.floor((chartHeight - legendTitleH) / legendEachH);
  const legendColumn = Math.ceil(legendList.length / legendStep);

  const legendTotalw =
    legendTitleW > legendColumn * legendEachW
      ? legendTitleW
      : legendColumn * legendEachW;

  const chartWidth =
    width -
    left -
    right -
    yTitleTotalW -
    yAxisW -
    legendLeftSpace -
    legendTotalw;

  // 显示所有分组
  const someGroupChecked = groupcheckedList.some((item) => item.checked);

  // x轴值映射
  const xScale = d3.scaleLinear().domain(xDomain).range([0, chartWidth]);
  // y轴值映射
  const yScale = d3.scaleLinear().domain(yDomain).range([chartHeight, 0]);

  // X轴
  const xAxis = d3
    .axisBottom(xScale)
    .tickSizeOuter(border_enabled ? -chartHeight : 0);
  // Y轴
  const yAxis = d3
    .axisLeft(yScale)
    .tickSizeOuter(border_enabled ? -chartWidth : 0);

  !d3.select(container).select('svg').empty() &&
    d3.select(container).select('svg').remove();

  // 创建svg
  const svg = d3
    .select(container)
    .append('svg')
    .attr('width', width)
    .attr('height', height)
    .attr('id', 'pca-svg-container');

  // 创建X轴
  svg
    .append('g')
    .attr('class', 'svg-x-axis')
    .attr(
      'transform',
      `translate(${left + yTitleTotalW + yAxisW}, ${
        height - bottom - xTitleTotalH - xAxisH
      })`
    )
    .call(xAxis)
    .call((g) => {
      g.selectAll('text')
        .attr('fill', x_text_color)
        .attr('font-size', x_text_size)
        .attr('font-family', x_text_font)
        .attr(
          'tmpY',
          g.select('text').attr('tmpY') || g.select('text').attr('dy')
        )
        .attr(
          'dy',
          x_text_rotate > 70 && x_text_rotate <= 90
            ? '0.35em'
            : x_text_rotate >= -90 && x_text_rotate < -70
            ? '0.4em'
            : g.select('text').attr('tmpY')
        )
        .attr(
          'text-anchor',
          x_text_rotate ? (x_text_rotate > 0 ? 'start' : 'end') : 'middle'
        )
        .attr(
          'transform',
          `translate(0, 0) ${
            x_text_rotate
              ? `rotate(${x_text_rotate} 0 ${g.select('text').attr('y')})`
              : ''
          }`
        );
    });

  // 创建Y轴
  svg
    .append('g')
    .attr('class', 'svg-y-axis')
    .attr(
      'transform',
      `translate(${left + yTitleTotalW + yAxisW}, ${top + titleTotalH})`
    )
    .call(yAxis)
    .call((g) => {
      g.selectAll('text')
        .attr('fill', y_text_color)
        .attr('font-size', y_text_size)
        .attr('font-family', y_text_font);
    });

  // 主标题
  svg
    .append('g')
    .attr('class', 'svg-main-title')
    .append('text')
    .text(main_title)
    .attr('fill', main_title_color)
    .attr('font-family', main_title_font)
    .attr('font-size', main_title_size)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'ideographic')
    .attr(
      'transform',
      `translate(${left + yTitleTotalW + yAxisW + chartWidth / 2}, ${
        main_title ? top + titleH : 0
      })`
    );

  // X轴标题
  svg
    .append('g')
    .attr('class', 'svg-x-title')
    .append('text')
    .text(x_title + ` [${data.var.y}%]`)
    .attr('fill', x_title_color)
    .attr('font-family', x_title_font)
    .attr('font-size', x_title_size)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'hanging')
    .attr(
      'transform',
      `translate(${left + yTitleTotalW + yAxisW + chartWidth / 2}, ${
        height - bottom - xTitleH
      })`
    );

  // Y轴标题
  svg
    .append('g')
    .attr('class', 'svg-y-title')
    .append('text')
    .text(y_title + ` [${data.var.y}%]`)
    .attr('fill', y_title_color)
    .attr('font-family', y_title_font)
    .attr('font-size', y_title_size)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'hanging')
    .attr(
      'transform',
      `translate(${left}, ${top + titleH + chartHeight / 2}) rotate(-90)`
    );

  if (someGroupChecked) {
    // 图例
    const legendEl = svg
      .append('g')
      .attr('cursor', 'pointer')
      .attr('class', 'svg-legend')
      .attr(
        'transform',
        `translate(${width - right - legendTotalw}, ${
          top + titleTotalH + legendTitleH
        })`
      );

    // 图例标题
    legendEl
      .append('g')
      .attr('class', 'svg-legend-title')
      .append('text')
      .text(legend_title)
      .attr('fill', legend_title_color)
      .attr('font-family', legend_title_font)
      .attr('font-size', legend_title_size + 'px')
      .attr('dominant-baseline', 'text-after-edge');

    // 图例icon
    legendEl
      .append('g')
      .attr('class', 'svg-legend-path')
      .selectAll('path')
      .data(legendList)
      .enter()
      .append('path')
      .attr('index', (d, i) => i)
      .attr('visibility', (d, i) =>
        groupcheckedList[i].checked ? 'visible' : 'hidden'
      )
      .attr('class', (d, i) => `svg-legend-path-item svg-legend-path-item${i}`)
      .attr('fill', (d, i) => colors[i % colors.length])
      .attr('d', (d, i) => {
        let group = data.groups[i].group;
        let type = groupSymbolSet[group];
        let symbol = d3
          .symbol()
          .type(symbolTypes[type])
          .size(legend_size * symbolZoomTimes);
        return symbol();
      })
      .attr('transform', (d, i) => {
        let times = Math.floor(i / legendStep);
        return `translate(${legend_size + legendEachW * times}, ${
          legendTitleSpace +
          // legendLabelH / 2 +
          (legendLabelH + legendBottomSpace) * (i % legendStep)
        })`;
      })
      .on('mouseover', function (d, i) {
        let index = d3.select(this).attr('index');
        legendMouse('mouseover', index, data.groups);
      })
      .on('mouseout', function (d, i) {
        let index = d3.select(this).attr('index');
        legendMouse('mouseout', index, data.groups);
      })
      .on('click', function (d, i) {
        let index = d3.select(this).attr('index');
        legendClick(index, colors[index]);
      });

    // 图例标签
    legendEl
      .append('g')
      .attr('class', 'svg-legend-label')
      .selectAll('text')
      .data(legendList)
      .enter()
      .append('text')
      .text((d) => d.label)
      .attr('index', (d, i) => i)
      .attr('fill', legend_text_color)
      .attr('font-size', legend_text_size)
      .attr('font-family', legend_text_font)
      .attr('dominant-baseline', 'central')
      .attr('visibility', (d, i) =>
        groupcheckedList[i].checked ? 'visible' : 'hidden'
      )
      .attr(
        'class',
        (d, i) => `svg-legend-label-item svg-legend-label-item${i}`
      )
      .attr('transform', (d, i) => {
        let times = Math.floor(i / legendStep);
        return `translate(${
          legend_size * 2 + legendLabelSpace + legendEachW * times
        }, ${
          legendTitleSpace +
          // legendLabelH / 2 +
          (legendLabelH + legendBottomSpace) * (i % legendStep)
        })`;
      })
      .on('mouseover', function (d, i) {
        let index = d3.select(this).attr('index');
        legendMouse('mouseover', index, data.groups);
      })
      .on('mouseout', function (d, i) {
        let index = d3.select(this).attr('index');
        legendMouse('mouseout', index, data.groups);
      })
      .on('click', function (d, i) {
        let index = d3.select(this).attr('index');
        legendClick(index, colors[index]);
      });
  }

  if (grid_enabled) {
    // console.log(xAxis.scale().ticks());
    // console.log(yAxis.scale().ticks());
    // 网格线Y轴
    d3.selectAll('.svg-x-axis .tick')
      .append('line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', 0)
      .attr('y2', -chartHeight)
      .attr('stroke-width', 1)
      .attr('stroke', 'rgba(0, 0, 0, 0.2)')
      .style('stroke-dasharray', '5 5');

    d3.selectAll('.svg-y-axis .tick')
      .append('line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', chartWidth)
      .attr('y2', 0)
      .attr('stroke-width', 1)
      .attr('stroke', 'rgba(0, 0, 0, 0.2)')
      .style('stroke-dasharray', '5 5');
  }

  // 原点辅助线
  if (auxiliary_line_enabled) {
    const auxiliaryEl = svg
      .append('g')
      .attr('class', 'svg-zero-line')
      .attr(
        'transform',
        `translate(${left + yTitleTotalW + yAxisW}, ${top + titleTotalH})`
      )
      .attr('stroke-dasharray', '5, 5');

    auxiliaryEl
      .append('line')
      .attr('class', 'svg-zero-line-x')
      .attr('x1', xScale(0) + 0.5)
      .attr('y1', chartHeight)
      .attr('x2', xScale(0) + 0.5)
      .attr('y2', 0)
      .attr('stroke', 'rgba(0, 0, 0, 0.4)');

    auxiliaryEl
      .append('line')
      .attr('class', 'svg-zero-line-y')
      .attr('x1', 0)
      .attr('y1', yScale(0) + 0.5)
      .attr('x2', chartWidth)
      .attr('y2', yScale(0) + 0.5)
      .attr('stroke', 'rgba(0, 0, 0, 0.4)');
  }

  // 绘图区
  const groups = svg
    .append('g')
    .attr('class', 'svg-groups')
    .attr(
      'transform',
      `translate(${left + yTitleTotalW + yAxisW}, ${top + titleTotalH})`
    );

  // 多边形（按组连线）
  if (plot_type === 'hull' && someGroupChecked) {
    groups
      .append('g')
      .attr('class', 'svg-groups-hull')
      .selectAll('.svg-groups-hull-group')
      .data(data.groups)
      .enter()
      .append('g')
      .attr('fill-opacity', opacity)
      .attr('fill', (d, i) => colors[i % colors.length])
      .attr('visibility', (d, i) =>
        groupcheckedList[i].checked ? 'visible' : 'hidden'
      )
      .attr(
        'class',
        (d, i) => `svg-groups-hull-group svg-groups-hull-group${i}`
      )
      .append('polygon')
      .attr('stroke-width', 1)
      .attr('stroke', (d, i) => colors[i % colors.length])
      .attr('stroke-dasharray', lineShapes[line_type])
      .attr('points', (d, i) => {
        let points = '';
        d.hull.forEach((item) => {
          points += `${xScale(item.x)}, ${yScale(item.y)} `;
        });
        return points;
      });
  }

  // 椭圆
  if (plot_type === 'ellipse' && someGroupChecked) {
    groups
      .append('g')
      .attr('class', 'svg-groups-ellipse')
      .selectAll('.svg-groups-ellipse-group')
      .data(data.groups)
      .enter()
      .append('g')
      .attr('fill-opacity', opacity)
      .attr('fill', (d, i) => colors[i % colors.length])
      .attr('visibility', (d, i) =>
        groupcheckedList[i].checked ? 'visible' : 'hidden'
      )
      .attr(
        'class',
        (d, i) => `svg-groups-ellipse-group svg-groups-ellipse-group${i}`
      )
      .append('polygon')
      .attr('stroke-width', 1)
      .attr('stroke', (d, i) => colors[i % colors.length])
      .attr('stroke-dasharray', lineShapes[line_type])
      .attr('points', (d, i) => {
        let points = '';
        d.ellipse.forEach((item) => {
          points += `${xScale(item.x)}, ${yScale(item.y)} `;
        });
        return points;
      });
  }

  // 中心点连线
  if (radial_line_enabled && someGroupChecked) {
    groups
      .append('g')
      .attr('class', 'svg-groups-line')
      .selectAll('.svg-groups-line-group')
      .data(data.groups)
      .enter()
      .append('g')
      .attr('index', (d, i) => i)
      .attr('stroke-opacity', 0.3)
      .attr('stroke', (d, i) => colors[i % colors.length])
      .attr('visibility', (d, i) =>
        groupcheckedList[i].checked ? 'visible' : 'hidden'
      )
      .attr(
        'class',
        (d, i) => `svg-groups-line-group svg-groups-line-group${i}`
      )
      .selectAll('line')
      .data((d, i) => d.data.scatter)
      .enter()
      .append('line')
      .attr('x1', (d, i, elList) => {
        let index = d3.select(elList[i].parentElement).attr('index');
        let centroids = data.groups[index].centroids;
        return xScale(centroids.x);
      })
      .attr('y1', (d, i, elList) => {
        let index = d3.select(elList[i].parentElement).attr('index');
        let centroids = data.groups[index].centroids;
        return yScale(centroids.y);
      })
      .attr('x2', (d) => xScale(d.x))
      .attr('y2', (d) => yScale(d.y));
  }

  if (someGroupChecked) {
    // 散点
    groups
      .append('g')
      .attr('class', 'svg-groups-scatter')
      .selectAll('.svg-groups-scatter-group')
      .data(data.groups)
      .enter()
      .append('g')
      .attr('index', (d, i) => i)
      .attr('fill', (d, i) => colors[i % colors.length])
      .attr('visibility', (d, i) =>
        groupcheckedList[i].checked ? 'visible' : 'hidden'
      )
      .attr(
        'class',
        (d, i) =>
          `svg-groups-common svg-groups-scatter-group svg-groups-scatter-group${i}`
      )
      .selectAll('path')
      .data((d) => d.data.scatter)
      .enter()
      .append('path')
      .attr('d', (d, i, elList) => {
        let index = d3.select(elList[i].parentElement).attr('index');
        let group = data.groups[index].group;
        let type = groupSymbolSet[group];
        let symbol = d3
          .symbol()
          .type(symbolTypes[type])
          .size(dot_size * symbolZoomTimes);
        return symbol();
      })
      .attr('transform', (d, i) => `translate(${xScale(d.x)}, ${yScale(d.y)})`)
      .on('mouseover', function (d, i) {
        let index = d3.select(this.parentElement).attr('index');
        let group = data.groups[index].group;
        let type = groupSymbolSet[group];
        let symbol = d3
          .symbol()
          .type(symbolTypes[type])
          .size(dot_size * symbolZoomTimesHover);
        d3.select(this).attr('d', symbol());
        d3.select('body')
          .append('div')
          .attr('class', 'scatter-tooltip')
          .html(
            `<div>
              group: ${data.groups[index].group}
              </div>
              <div>
                sample: ${d.label}
              </div>
              <div>
                X轴：${d.x}
              </div>
              <div>
                Y轴：${d.y}
              </div>
              `
          )
          .style('position', 'fixed')
          .style('left', `${d3.event.x + 15}px`)
          .style('top', `${d3.event.y - 27}px`)
          .style('padding', '8px 5px')
          .style('border-radius', '4px')
          .style('font-size', '12px')
          .style('color', '#555')
          .style('background', 'rgba(255, 255,  255, .8)')
          .style(
            'border',
            `1px solid ${d3.select(this.parentElement).attr('fill')}`
          );
      })
      .on('mouseout', function (d, i, elList) {
        let index = d3.select(this.parentElement).attr('index');
        let group = data.groups[index].group;
        let type = groupSymbolSet[group];
        let symbol = d3
          .symbol()
          .type(symbolTypes[type])
          .size(dot_size * symbolZoomTimes);
        d3.select('.scatter-tooltip').remove();
        d3.select(this).attr('d', symbol());
      });

    // 散点标签
    groups
      .append('g')
      .attr('class', 'svg-groups-label')
      .selectAll('.svg-groups-label-group')
      .data(data.groups)
      .enter()
      .append('g')
      .attr('index', (d, i) => i)
      .attr('visibility', (d, i) =>
        groupcheckedList[i].checked ? 'visible' : 'hidden'
      )
      .attr(
        'class',
        (d, i) => `svg-groups-label-group svg-groups-label-group${i}`
      )
      .selectAll('text')
      .data((d) => d.data.scatter)
      .enter()
      .append('text')
      .text((d) => d.label)
      .attr('text-anchor', 'middle')
      .attr('fill', scatter_label_color)
      .attr('font-size', scatter_label_size)
      .attr('font-family', scatter_label_font)
      .attr('x', (d) => xScale(d.x))
      .attr('y', (d) => yScale(d.y) - dot_size)
      .attr('visibility', function (d, i) {
        let index = d3.select(this.parentElement).attr('index');
        let group = data.groups[index].group;
        return i + 1 > groupCountSet[group] ? 'hidden' : 'visible';
      })
      .on('mouseover', function (d, i) {
        d3.select(this).attr('cursor', 'move');
      })
      .on('mouseout', function (d, i) {
        d3.select(this).attr('cursor', 'default');
      })
      .call(dragChange());
  }

  // 物种
  let species = svg
    .append('g')
    .attr('class', 'svg-species')
    .attr(
      'transform',
      `translate(${left + yTitleTotalW + yAxisW}, ${top + titleTotalH})`
    );

  species
    .append('defs')
    .append('marker')
    .attr('id', 'speciesRow')
    .attr('markerWidth', 8)
    .attr('markerHeight', 8)
    .attr('refX', 6.5)
    .attr('refY', 4)
    .attr('fill', 'none')
    .attr('orient', 'auto')
    .append('polyline')
    .attr('points', '0,0 8,4 0,8')
    .attr('stroke-wdith', 1.5)
    .attr('stroke-opacity', 0.8)
    .attr('stroke', species_text_color);

  species
    .append('g')
    .attr('class', 'svg-species-line')
    .selectAll('line')
    .data(data.speciesList)
    .enter()
    .append('line')
    .attr('x1', xScale(0))
    .attr('y1', yScale(0))
    .attr('x2', (d) => xScale(d.x))
    .attr('y2', (d) => yScale(d.y))
    .attr('stroke', species_text_color)
    .attr('marker-end', 'url(#speciesRow)')
    .attr('visibility', (d, i) =>
      i + 1 > species_count ? 'hidden' : 'visible'
    );

  species
    .append('g')
    .attr('class', 'svg-species-label')
    .selectAll('text')
    .data(data.speciesList)
    .enter()
    .append('text')
    .text((d) => d.label)
    .attr('x', (d) => xScale(d.x))
    .attr('y', (d) => yScale(d.y))
    .attr('text-anchor', 'middle')
    .attr('fill', species_text_color)
    .attr('font-family', species_text_font)
    .attr('font-size', species_text_size + 'px')
    .attr('dominant-baseline', (d) => (d.y >= 0 ? 'ideographic' : 'hanging'))
    .on('mouseover', function (d, i) {
      d3.select(this).attr('cursor', 'move');
    })
    .attr('visibility', (d, i) =>
      i + 1 > species_count ? 'hidden' : 'visible'
    )
    .on('mouseout', function (d, i) {
      d3.select(this).attr('cursor', 'default');
    })
    .call(dragChange());

  // 因子
  let factor = svg
    .append('g')
    .attr('class', 'svg-factor')
    .attr(
      'transform',
      `translate(${left + yTitleTotalW + yAxisW}, ${top + titleTotalH})`
    );

  factor
    .append('defs')
    .append('marker')
    .attr('id', 'factorRow')
    .attr('markerWidth', 8)
    .attr('markerHeight', 8)
    .attr('refX', 6.5)
    .attr('refY', 4)
    .attr('fill', 'none')
    .attr('orient', 'auto')
    .append('polyline')
    .attr('points', '0,0 8,4 0,8')
    .attr('stroke-wdith', 1.5)
    .attr('stroke-opacity', 0.8)
    .attr('stroke', factor_text_color);

  factor
    .append('g')
    .attr('class', 'svg-factor-line')
    .selectAll('line')
    .data(factors)
    .enter()
    .append('line')
    .attr('x1', xScale(0))
    .attr('y1', yScale(0))
    .attr('x2', (d) => xScale(d.x))
    .attr('y2', (d) => yScale(d.y))
    .attr('stroke', factor_text_color)
    .attr('marker-end', 'url(#factorRow)')
    .attr('visibility', (d, i) => (factors[i].checked ? 'visible' : 'hidden'));

  factor
    .append('g')
    .attr('class', 'svg-factor-label')
    .selectAll('text')
    .data(factors)
    .enter()
    .append('text')
    .text((d) => d.label)
    .attr('x', (d) => xScale(d.x))
    .attr('y', (d) => yScale(d.y))
    .attr('text-anchor', 'middle')
    .attr('fill', factor_text_color)
    .attr('font-family', factor_text_font)
    .attr('font-size', factor_text_size + 'px')
    .attr('dominant-baseline', (d) => (d.y >= 0 ? 'ideographic' : 'hanging'))
    .on('mouseover', function (d, i) {
      d3.select(this).attr('cursor', 'move');
    })
    .attr('visibility', (d, i) => (factors[i].checked ? 'visible' : 'hidden'))
    .on('mouseout', function (d, i) {
      d3.select(this).attr('cursor', 'default');
    })
    .call(dragChange());
};
export default rdaChart;
