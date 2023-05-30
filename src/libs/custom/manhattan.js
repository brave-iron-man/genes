import * as d3 from "d3";

function manhattanRender(options = {}, callback = () => {}) {
  let defaultOptions = {
    normalId: "manhattan-normal",
    circularId: "manhattan-circular",
    densityId: "manhattan-density",

    reset: false,
    isLog10: true,
    isDrag: false,
    width: 800,
    height: 800,
    left: 30,
    right: 30,
    top: 30,
    bottom: 20,
    plot_type: "density",
    colors: ["blue", "pink", "yellow"],
    densityColors: ["red", "green", "blue"],
    scatter_type: "circle",
    scatter_size: 5,
    is_density: true,

    threshold: "",
    thresholdList: ["0.5", "0.3"],
    threshold_line_color: "#000000",
    threshold_line_style: "dashed",
    threshold_line_width: 1,

    is_signal: true,
    signal_scatter_size: 5,
    signal_scatter_type: "circle",
    signal_scatter_color: "#2196f3",

    highlightList: [],
    highlight_mode: "textarea",
    highlight_textarea: "",
    highlight_path: "",
    highlight_scatter_type: "circle",
    highlight_scatter_size: 6,
    highlight_scatter_color: "#ff0000",
    is_highlight_label: true,
    highlight_label_size: 14,
    highlight_label_font: "sans",
    highlight_label_color: "#000000",

    main_title: "Manhattan Plot",
    main_title_font: "sans",
    main_title_size: 14,
    main_title_color: "#000000",

    x_title: "Chr",
    x_title_font: "sans",
    x_title_size: 16,
    x_title_color: "#000000",
    x_label_font: "sans",
    x_label_size: 14,
    x_label_color: "#000000",
    x_label_rotate: 0,

    y_title: "-log10(Pvalue)",
    y_title_font: "sans",
    y_title_size: 14,
    y_title_color: "#000000",
    y_label_font: "sans",
    y_label_size: 16,
    y_label_color: "#000000",

    legend_label_size: 12,
    legend_label_font: "sans",
    legend_label_color: "#000000",

    chrUnit: "Mb",
    chrXMax: 295.554054,
    chrXMin: 0,
    pValueYMax: 1,
    pValueYMin: 0,
    window_size: 1,
    chrDataMin: 0,
    chrDataMax: 4,
    snpColor: "#e5e5e5",
    data: [],
    chrData: [],
    densityChrLabel: [],
    chrProportion: [
      {
        chr: "1",
        proportion: 1
      },
      {
        chr: "10",
        proportion: 0.25758575451649873
      },
      {
        chr: "11",
        proportion: 0.2585953025026007
      },
      {
        chr: "12",
        proportion: 0.2167469068111649
      },
      {
        chr: "13",
        proportion: 0.7292614365560351
      },
      {
        chr: "14",
        proportion: 0.4582841925761573
      },
      {
        chr: "15",
        proportion: 0.5655118538824034
      },
      {
        chr: "16",
        proportion: 0.2822758269456862
      },
      {
        chr: "17",
        proportion: 0.19195340152566473
      },
      {
        chr: "18",
        proportion: 0.1835464351302723
      },
      {
        chr: "2",
        proportion: 0.5161868664471102
      },
      {
        chr: "3",
        proportion: 0.4739707444513686
      },
      {
        chr: "4",
        proportion: 0.47266374833755453
      },
      {
        chr: "5",
        proportion: 0.3499563264322539
      },
      {
        chr: "6",
        proportion: 0.5641712361692052
      },
      {
        chr: "7",
        proportion: 0.43745873978098093
      },
      {
        chr: "8",
        proportion: 0.5006976794843762
      },
      {
        chr: "9",
        proportion: 0.5068014292911712
      },
      {
        chr: "X",
        proportion: 0.42719566621136584
      }
    ]
    // data: [
    //   [
    //     {
    //       x: 0,
    //       y: 0.478489927,
    //       window_density: 1,
    //       label: "MARC0062973"
    //     },
    //     {
    //       x: 1,
    //       y: 0.418831439,
    //       window_density: 0,
    //       label: "MARC0085290"
    //     },
    //     {
    //       x: 0.17531540404350154,
    //       y: 0.39582686,
    //       window_density: 2,
    //       label: "MARC0085404"
    //     }
    //   ],
    //   [
    //     {
    //       x: 0,
    //       y: 0.917604899,
    //       window_density: 2,
    //       label: "ASGA0047610"
    //     },
    //     {
    //       x: 0.9126520967233093,
    //       y: 0.337612247,
    //       window_density: 1,
    //       label: "ASGA0047620"
    //     },
    //     {
    //       x: 1,
    //       y: 0.741864948,
    //       window_density: 3,
    //       label: "ASGA0047625"
    //     }
    //   ],
    //   [
    //     {
    //       x: 0,
    //       y: 0.810830484,
    //       window_density: 1,
    //       label: "ALGJ0062468"
    //     },
    //     {
    //       x: 0.6869434301595841,
    //       y: 0.952940486,
    //       window_density: 3,
    //       label: "ALGL0064149"
    //     },
    //     {
    //       x: 1,
    //       y: 0.942396567,
    //       window_density: 4,
    //       label: "ALGL0102004"
    //     }
    //   ],
    //   [
    //     {
    //       x: 1,
    //       y: 0.204757366,
    //       window_density: 3,
    //       label: "MARC0046077"
    //     },
    //     {
    //       x: 0,
    //       y: 0.611935512,
    //       window_density: 2,
    //       label: "MARC0046612"
    //     },
    //     {
    //       x: 0.19346632378787182,
    //       y: 0.771049756,
    //       window_density: 1,
    //       label: "MARC0048336"
    //     }
    //   ],
    //   [
    //     {
    //       x: 0,
    //       y: 0.544825345,
    //       window_density: 4,
    //       label: "ALGD0067341"
    //     },
    //     {
    //       x: 0.10358813050383195,
    //       y: 0.716621218,
    //       window_density: 1,
    //       label: "ALGD0067348"
    //     },
    //     {
    //       x: 1,
    //       y: 0.28152858,
    //       window_density: 2,
    //       label: "ALGD0067468"
    //     }
    //   ],
    //   [
    //     {
    //       x: 0,
    //       y: 0.989092561,
    //       window_density: 3,
    //       label: "INRA0048453"
    //     },
    //     {
    //       x: 0.07606015801622563,
    //       y: 0.915283848,
    //       window_density: 2,
    //       label: "INRA0048454"
    //     },
    //     {
    //       x: 1,
    //       y: 0.153902692,
    //       window_density: 1,
    //       label: "INRA0048518"
    //     }
    //   ],
    //   [
    //     {
    //       x: 0,
    //       y: 0.751012562,
    //       window_density: 1,
    //       label: "ALGA0088352"
    //     },
    //     {
    //       x: 1,
    //       y: 0.751924616,
    //       window_density: 2,
    //       label: "ALGL0106798"
    //     },
    //     {
    //       x: 0.34209320366640716,
    //       y: 0.541300166,
    //       window_density: 3,
    //       label: "ALGL0107031"
    //     }
    //   ],
    //   [
    //     {
    //       x: 0,
    //       y: 0.403118389,
    //       window_density: 2,
    //       label: "ALGK0091441"
    //     },
    //     {
    //       x: 0.6900488875840853,
    //       y: 0.776577567,
    //       window_density: 1,
    //       label: "ALGK0091448"
    //     },
    //     {
    //       x: 1,
    //       y: 0.857893353,
    //       window_density: 3,
    //       label: "ALGK0091453"
    //     }
    //   ],
    //   [
    //     {
    //       x: 0,
    //       y: 0.528853377,
    //       window_density: 2,
    //       label: "ALGE0094902"
    //     },
    //     {
    //       x: 0.9420254141451189,
    //       y: 0.256035042,
    //       window_density: 3,
    //       label: "ALGE0094916"
    //     },
    //     {
    //       x: 1,
    //       y: 0.280296961,
    //       window_density: 1,
    //       label: "ALGE0094920"
    //     }
    //   ],
    //   [
    //     {
    //       x: 0,
    //       y: 0.042056724,
    //       window_density: 3,
    //       label: "ALGE0097188"
    //     },
    //     {
    //       x: 0.9816309594209165,
    //       y: 0.951087453,
    //       window_density: 1,
    //       label: "ALGE0097680"
    //     },
    //     {
    //       x: 1,
    //       y: 0.747699387,
    //       window_density: 2,
    //       label: "ALGE0097687"
    //     }
    //   ],
    //   [
    //     {
    //       x: 1,
    //       y: 0.811050027,
    //       window_density: 3,
    //       label: "ALGA0111707"
    //     },
    //     {
    //       x: 0.26654745411815955,
    //       y: 0.500259633,
    //       window_density: 2,
    //       label: "ALGE0120895"
    //     },
    //     {
    //       x: 0,
    //       y: 0.436004409,
    //       window_density: 1,
    //       label: "MARC0028061"
    //     }
    //   ],
    //   [
    //     {
    //       x: 1,
    //       y: 0.849952803,
    //       window_density: 4,
    //       label: "MARC0042755"
    //     },
    //     {
    //       x: 0,
    //       y: 0.814023503,
    //       window_density: 3,
    //       label: "MARC0051705"
    //     },
    //     {
    //       x: 0.655700320758448,
    //       y: 0.680299175,
    //       window_density: 2,
    //       label: "MARC0053267"
    //     }
    //   ],
    //   [
    //     {
    //       x: 0,
    //       y: 0.336217456,
    //       window_density: 4,
    //       label: "ALGD0026402"
    //     },
    //     {
    //       x: 0.01962713384799213,
    //       y: 0.566386878,
    //       window_density: 2,
    //       label: "ALGD0026433"
    //     },
    //     {
    //       x: 1,
    //       y: 0.333408494,
    //       window_density: 1,
    //       label: "ALGD0027408"
    //     }
    //   ],
    //   [
    //     {
    //       x: 0,
    //       y: 0.136471819,
    //       window_density: 4,
    //       label: "ALGK0030689"
    //     },
    //     {
    //       x: 0.06724417899141097,
    //       y: 0.40788871,
    //       window_density: 1,
    //       label: "ALGK0030722"
    //     },
    //     {
    //       x: 1,
    //       y: 0.074448475,
    //       window_density: 2,
    //       label: "ALGK0031314"
    //     }
    //   ],
    //   [
    //     {
    //       x: 0,
    //       y: 0.908530166,
    //       window_density: 4,
    //       label: "ALGF0036452"
    //     },
    //     {
    //       x: 1,
    //       y: 0.948128829,
    //       window_density: 1,
    //       label: "ALGI0113744"
    //     },
    //     {
    //       x: 0.1549280118307415,
    //       y: 0.909302688,
    //       window_density: 3,
    //       label: "ALGM0037838"
    //     }
    //   ],
    //   [
    //     {
    //       x: 0,
    //       y: 0.443523157,
    //       window_density: 1,
    //       label: "ALGM0041077"
    //     },
    //     {
    //       x: 0.06282124306657445,
    //       y: 0.239317587,
    //       window_density: 2,
    //       label: "ALGM0041087"
    //     },
    //     {
    //       x: 1,
    //       y: 0.725042514,
    //       window_density: 3,
    //       label: "ALGM0041195"
    //     }
    //   ],
    //   [
    //     {
    //       x: 0,
    //       y: 0.309567607,
    //       window_density: 1,
    //       label: "ALGD0048711"
    //     },
    //     {
    //       x: 0.33210511048469776,
    //       y: 0.642991427,
    //       window_density: 3,
    //       label: "ALGD0048717"
    //     },
    //     {
    //       x: 1,
    //       y: 0.767942973,
    //       window_density: 2,
    //       label: "ALGD0048720"
    //     }
    //   ],
    //   [
    //     {
    //       x: 1,
    //       y: 0.496016368,
    //       window_density: 2,
    //       label: "ALGE0054650"
    //     },
    //     {
    //       x: 0,
    //       y: 0.603411186,
    //       window_density: 1,
    //       label: "ALGE0120617"
    //     },
    //     {
    //       x: 0.4079678320439746,
    //       y: 0.936400758,
    //       window_density: 3,
    //       label: "MARC0052480"
    //     }
    //   ],
    //   [
    //     {
    //       x: 0,
    //       y: 0.895233093,
    //       window_density: 2,
    //       label: "ALGF0100193"
    //     },
    //     {
    //       x: 0.9921399305524038,
    //       y: 0.76763015,
    //       window_density: 3,
    //       label: "ALGF0100242"
    //     },
    //     {
    //       x: 1,
    //       y: 0.935531363,
    //       window_density: 1,
    //       label: "ALGF0100245"
    //     }
    //   ],
    //   [
    //     {
    //       x: 0,
    //       y: 0.48895214,
    //       window_density: 1,
    //       label: "CAHM0000185"
    //     }
    //   ]
    // ],
    // chrData: [
    //   [
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
    //   ],
    //   [
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
    //     0
    //   ],
    //   [
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0
    //   ],
    //   [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    //   [2, 0],
    //   [
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 2
    //   ],
    //   [
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
    //   ],
    //   [
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
    //   ],
    //   [
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1
    //   ],
    //   [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    //   [
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
    //   ],
    //   [
    //     0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     1, 0, 0, 0, 0, 0, 0, 0, 0, 0
    //   ],
    //   [
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0
    //   ],
    //   [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0],
    //   [
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0
    //   ],
    //   [
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     2
    //   ],
    //   [
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2
    //   ],
    //   [
    //     0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
    //   ],
    //   [
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    //     0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0
    //   ],
    //   [1]
    // ],
    // densityChrLabel: [
    //   "1",
    //   "2",
    //   "3",
    //   "4",
    //   "5",
    //   "6",
    //   "7",
    //   "8",
    //   "9",
    //   "10",
    //   "11",
    //   "12",
    //   "13",
    //   "14",
    //   "15",
    //   "16",
    //   "17",
    //   "18",
    //   "X",
    //   "Y"
    // ]
  };
  options = {
    ...defaultOptions,
    ...options
  };

  function getLinearColors(colors, chrDataMax, chrDataMin) {
    let domain = [];
    let domainStep = (chrDataMax - chrDataMin) / (colors.length - 1);

    colors.forEach((item, i) => {
      let value = chrDataMin + i * domainStep;
      domain.push(value);
    });

    return d3.scaleLinear().domain(domain).range(colors);
  }

  function getCanvasFontArr(text = "", font = "14px serif") {
    const cvs = document.createElement("canvas");
    const ctx = cvs.getContext("2d");

    ctx.font = font;
    const fontAttr = ctx.measureText(text);

    cvs.remove();
    const {
      actualBoundingBoxLeft,
      actualBoundingBoxRight,
      actualBoundingBoxAscent,
      actualBoundingBoxDescent
    } = fontAttr;

    return {
      width: actualBoundingBoxLeft + actualBoundingBoxRight,
      height: actualBoundingBoxAscent + actualBoundingBoxDescent
    };
  }

  function getBorder(type, width) {
    if (type === "solid") {
      return [0, 0];
    } else if (type === "dashed") {
      return [8, 8];
    } else if (type === "dotted") {
      return [width, width];
    } else if (type === "dotdash") {
      return [10, 2, 2, 5];
    } else if (type === "longdash") {
      return [20, 2, 2, 5];
    }
  }

  function getLabelLocation(
    snpList = [],
    snpWidthList = [],
    perSnpSpace = 10,
    space = 0
  ) {
    let restSpace = 0;
    let obj = {
      snpX: 0,
      snpIndex: 0,
      snpTime: 0
    };
    for (let i = 0; i < snpList.length; i++) {
      let snpTotalSpace = (i + 1) * perSnpSpace;
      let snpTotalMinWidth = snpWidthList
        .slice(0, i)
        .reduce((pre, next) => pre + next, 0);
      let snpTotalMaxWidth = snpWidthList
        .slice(0, i + 1)
        .reduce((pre, next) => pre + next, 0);

      if (space < perSnpSpace) {
        obj = {
          snpX: 0,
          snpIndex: 0,
          snpTime: space / perSnpSpace
        };
        return obj;
      } else if (
        space >= snpTotalSpace + snpTotalMinWidth &&
        space <= snpTotalSpace + snpTotalMaxWidth
      ) {
        restSpace = space - snpTotalSpace - snpTotalMinWidth;
        obj = {
          snpIndex: i,
          snpTime: i + 1,
          snpX: restSpace / snpWidthList[i]
        };
        return obj;
      } else if (
        space > snpTotalSpace + snpTotalMaxWidth &&
        space < snpTotalSpace + snpTotalMaxWidth + perSnpSpace
      ) {
        restSpace = space - snpTotalSpace - snpTotalMaxWidth;
        obj = {
          snpX: 1,
          snpIndex: i,
          snpTime: i + 1 + restSpace / perSnpSpace
        };
        return obj;
      }
    }
    return obj;
  }

  function getMouseMoveLabel(highlightList, mouseX, mouseY, width, height) {
    for (let i = 0; i < highlightList.length; i++) {
      let item = highlightList[highlightList.length - 1 - i];
      let x = item.x * width;
      let y = item.y * height;
      let isTop = item.textBaseline === "top";
      let isXRange =
        mouseX >= x - item.labelW / 2 && mouseX <= x + item.labelW / 2;
      let isYRange =
        mouseY >= (isTop ? y : y - item.labelH) &&
        mouseY <= (isTop ? y + item.labelH : y);

      if (isXRange && isYRange) {
        return item;
      }
    }
    return false;
  }

  let xMaxPositionList = [];
  options.data.forEach(item => {
    let value = item.length
      ? Math.max.apply(
          null,
          item.map(value => value.x)
        )
      : 0;
    xMaxPositionList.push(value);
  });

  function manhattanNormal() {
    const canvas = document.querySelector(`#${options.normalId}`);
    canvas.width = options.width;
    canvas.height = options.height;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, options.width, options.height);
    let highlightList = [];
    let thresholdList = options.thresholdList;

    // let tmpThresholdValue = 0;
    // const tmpPValueYMax = Math.ceil(options.pValueYMax * 1.1);
    // if (thresholdList.length) {
    //   thresholdList.sort((a, b) => {
    //     return a - b;
    //   });
    //   // tmpThresholdValue = thresholdList[thresholdList.length - 1];
    //   // if (tmpThresholdValue > tmpPValueYMax) {
    //   if (thresholdList[thresholdList.length - 1] > options.pValueYMax) {
    //     options.pValueYMax = Number(tmpThresholdValue);
    //   }

    //   if (thresholdList[0] < options.pValueYMin) {
    //     options.pValueYMin = Number(thresholdList[0]);
    //   }
    // }

    const maxR = 10;
    const snpHeight = 28;
    const perSnpSpace = maxR;
    const snpBubbleSpace = maxR + 8;
    const snpYSpace = 2 * maxR;
    const snpXSpace = 15;

    const titleBubbleSpace = maxR + 5;
    const titleFont = options.main_title_size + "px " + options.main_title_font;
    const titleHeight = getCanvasFontArr(options.main_title, titleFont).height;

    const xTick = 6;
    const xTitleLabelSpace = 10;
    const xLabelTickSpace = 5;
    const xLabelStyleList = [];
    const xLabelFont = options.x_label_size + "px " + options.x_label_font;

    options.chrProportion.forEach(item => {
      xLabelStyleList.push(getCanvasFontArr(item.chr, xLabelFont));
    });

    const xLabelWidth = Math.max.apply(
      null,
      xLabelStyleList.map(item => item.width)
    );
    const xLabelHeight = xLabelStyleList[0].height;

    const xLabelRotateHeight =
      Math.sin((Math.PI * options.x_label_rotate) / 180) * xLabelWidth +
      Math.cos((Math.PI * options.x_label_rotate) / 180) * xLabelHeight;

    const xTitleFont = options.x_title_size + "px " + options.x_title_font;
    const xTitleHeight = getCanvasFontArr(options.x_title, xTitleFont).height;

    const yTick = 6;
    const yLabelTickSpace = 5;
    const yTitleLabelSpace = 10;

    const yTitleFont = options.y_title_size + "px " + options.y_title_font;
    const yTitleWidth = getCanvasFontArr(options.y_title, yTitleFont).height;

    const yLabelList = [];
    const yLabelStyleList = [];
    const yLabelDivide = 4;
    let pValueYMaxCeil = 0;
    let pValueYMinFloor = 0;
    // const pValueYMaxCeil =
    //   tmpPValueYMax > tmpThresholdValue
    //     ? tmpPValueYMax
    //     : Math.ceil(tmpThresholdValue);
    // const pValueYMax = Number(options.pValueYMax);
    // const pValueYMin = Number(options.pValueYMin);
    // const tmpPValue = Math.abs(pValueYMax * 0.05);

    // const pValueYMaxCeil =
    //   pValueYMax + tmpPValue > 0
    //     ? Math.ceil(pValueYMax + tmpPValue)
    //     : Math.ceil(tmpPValue);
    // const pValueYMinFloor = pValueYMin >= 0 ? 0 : Math.floor(pValueYMin);

    const pValueYMax = Number(options.pValueYMax);
    const pValueYMaxZoomIn = 1.2 * pValueYMax;
    const pValueYMaxZoomOut = 0.2 * pValueYMax;
    const pValueYMin = Number(options.pValueYMin);
    const pValueYMinZoomIn = 1.2 * pValueYMin;
    if (options.isLog10) {
      pValueYMinFloor = pValueYMin >= 0 ? 0 : Math.floor(pValueYMin);
      pValueYMaxCeil =
        pValueYMax * 1.05 > 0
          ? Math.ceil(pValueYMax * 1.05)
          : Math.ceil(pValueYMax * 0.05);
    } else {
      pValueYMaxCeil =
        pValueYMax >= 0
          ? pValueYMax === 0
            ? 0.1
            : pValueYMaxZoomIn < 0.1
            ? 0.1
            : Number(pValueYMaxZoomIn.toFixed(2))
          : pValueYMaxZoomOut < 0.1
          ? 0.1
          : Number(Math.abs(pValueYMaxZoomOut).toFixed(2));

      pValueYMinFloor =
        pValueYMin >= 0
          ? 0
          : Math.abs(pValueYMinZoomIn) < 0.1
          ? -0.1
          : Number(pValueYMinZoomIn.toFixed(2));
    }

    const yLabelStep = (pValueYMaxCeil - pValueYMinFloor) / (yLabelDivide - 1);
    const yLabelFont = options.y_label_size + "px " + options.y_label_font;
    for (let i = 0; i < yLabelDivide; i++) {
      let value = pValueYMinFloor + i * yLabelStep;
      if (parseInt(value) !== value) {
        value = value.toFixed(2);
      }
      yLabelList.push(value);
      yLabelStyleList.push(getCanvasFontArr(value, yLabelFont));
    }

    const yLabelWidth = Math.max.apply(
      null,
      yLabelStyleList.map(item => item.width)
    );

    const legRectWdith = 15;
    const legRectHeight = 20;
    const legLabelRectSpace = 5;
    const legRightSpace = maxR + 15;

    const legLabelStyleList = [];
    const legLabelList = [];

    const legDivide = 4;
    const legStep = (options.chrDataMax - options.chrDataMin) / (legDivide - 1);

    const legLabelFont =
      options.legend_label_size + "px " + options.legend_label_font;
    for (let i = 0; i < legDivide; i++) {
      let value = Math.ceil(options.chrDataMin + i * legStep);
      legLabelList.push(value);
      legLabelStyleList.push(getCanvasFontArr(value, legLabelFont));
    }

    const legLabelWidth = Math.max.apply(
      null,
      legLabelStyleList.map(item => item.width)
    );

    const yTitleTotalWidth = options.y_title
      ? yTitleWidth + yTitleLabelSpace
      : 0;
    const legTotalWidth = options.is_density
      ? legRightSpace + legRectWdith + legLabelRectSpace + legLabelWidth
      : options.x_label_rotate
      ? xLabelWidth * Math.cos((Math.PI * options.x_label_rotate) / 180)
      : 0;

    const titleTotalHeight = options.main_title
      ? titleBubbleSpace + titleHeight
      : 0;
    const snpTotalHeight = options.is_density ? snpHeight + snpBubbleSpace : 0;
    const xTitleTotalHeight = options.x_title
      ? xTitleHeight + xTitleLabelSpace
      : 0;

    const bubbleWidth =
      options.width -
      options.left -
      options.right -
      yTitleTotalWidth -
      yLabelWidth -
      yLabelTickSpace -
      yTick -
      snpYSpace -
      legTotalWidth;

    const bubbleHeight =
      options.height -
      options.top -
      options.bottom -
      titleTotalHeight -
      snpTotalHeight -
      snpXSpace -
      xTick -
      xLabelTickSpace -
      xLabelRotateHeight -
      xTitleTotalHeight;

    const perSnpWidthList = [];
    const snpSpaceTotal = perSnpSpace * options.data.length;
    const realBubbleWidth = bubbleWidth - snpSpaceTotal;
    const proportionTotal = options.chrProportion.reduce((total, item) => {
      return total + item.proportion;
    }, 0);
    options.chrProportion.forEach(item => {
      let snpWidth = (realBubbleWidth * item.proportion) / proportionTotal;
      perSnpWidthList.push(snpWidth);
    });
    // const bubbleTotal = options.data.reduce((total, item) => {
    //   return total + item.length;
    // }, 0);

    // const snpSpaceTotal = perSnpSpace * options.data.length;
    // const realBubbleWidth = bubbleWidth - snpSpaceTotal;
    // options.data.forEach(item => {
    //   let snpWidth = realBubbleWidth * (item.length / bubbleTotal);
    //   perSnpWidthList.push(snpWidth);
    // });

    function titleDraw() {
      if (!options.main_title) return;
      const x =
        options.left +
        yTitleTotalWidth +
        yLabelWidth +
        yLabelTickSpace +
        yTick +
        snpYSpace +
        bubbleWidth / 2;

      const y = options.top + titleHeight;
      ctx.save();
      ctx.font = titleFont;
      ctx.textAlign = "center";
      ctx.fillStyle = options.main_title_color;
      ctx.fillText(options.main_title, x, y);
      ctx.restore();
    }

    function yAxisDraw() {
      if (options.y_title) {
        const titleX = options.top + bubbleHeight / 2 + titleTotalHeight;

        const titleY = options.left + yTitleWidth;
        ctx.save();
        ctx.rotate(-Math.PI / 2);
        ctx.textAlign = "center";
        ctx.font = yTitleFont;
        ctx.fillStyle = options.y_title_color;
        ctx.fillText(options.y_title, -titleX, titleY);
        ctx.restore();
      }

      const yAxisLineX =
        options.left + yTitleTotalWidth + yLabelWidth + yLabelTickSpace + yTick;

      const yAxisLineY = options.top + titleTotalHeight;

      const perTickHeight = bubbleHeight / (yLabelDivide - 1);

      const labelX = options.left + yTitleTotalWidth;

      const labelY = bubbleHeight + options.top + titleTotalHeight;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(yAxisLineX, yAxisLineY);
      ctx.lineTo(yAxisLineX, yAxisLineY + bubbleHeight);
      ctx.stroke();

      for (let i = 0; i < yLabelList.length; i++) {
        let tickX = labelX + yLabelWidth + yLabelTickSpace;
        let tickY = labelY - perTickHeight * i;
        ctx.beginPath();
        ctx.moveTo(tickX, tickY);
        ctx.lineTo(tickX + yTick, tickY);
        ctx.stroke();

        ctx.font = yLabelFont;
        ctx.textBaseline = "middle";
        ctx.fillStyle = options.y_label_color;
        ctx.fillText(
          yLabelList[i],
          labelX + yLabelWidth - yLabelStyleList[i].width,
          tickY
        );
      }
      ctx.restore();
    }

    function xAxisDraw() {
      const xAxisLineX =
        options.left +
        yTitleTotalWidth +
        yLabelWidth +
        yLabelTickSpace +
        yTick +
        snpYSpace;

      const xAxisLineY =
        options.height -
        options.bottom -
        (options.x_title ? xTitleHeight + xTitleLabelSpace : 0) -
        xLabelRotateHeight -
        xLabelTickSpace -
        xTick;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(xAxisLineX, xAxisLineY);
      ctx.lineTo(xAxisLineX + bubbleWidth, xAxisLineY);
      ctx.stroke();
      let tickX = 0;
      let xLabelX = options.x_label_rotate
        ? -(xLabelHeight + Number(options.x_label_size)) / 2.5
        : 0;

      options.chrProportion.forEach((item, i) => {
        tickX += perSnpSpace;
        if (i) {
          tickX += perSnpWidthList[i - 1] / 2 + perSnpWidthList[i] / 2;
        } else {
          tickX += perSnpWidthList[i] / 2;
        }

        ctx.beginPath();
        ctx.moveTo(xAxisLineX + tickX, xAxisLineY);
        ctx.lineTo(xAxisLineX + tickX, xAxisLineY + xTick);
        ctx.stroke();
        ctx.save();
        ctx.translate(
          xAxisLineX + tickX,
          bubbleHeight +
            options.top +
            titleTotalHeight +
            snpTotalHeight +
            xLabelHeight +
            snpXSpace +
            xTick +
            xLabelTickSpace
        );

        ctx.rotate((Math.PI * options.x_label_rotate) / 180);

        if (options.x_label_rotate) {
          ctx.textBaseline = "middle";
        } else {
          ctx.textAlign = "center";
        }
        ctx.font = xLabelFont;
        ctx.fillStyle = options.x_label_color;
        ctx.fillText(item.chr, xLabelX, 0);
        ctx.restore();
      });

      if (options.x_title) {
        ctx.font = xTitleFont;
        ctx.textAlign = "center";
        ctx.fillStyle = options.x_title_color;
        ctx.fillText(
          options.x_title,
          xAxisLineX + bubbleWidth / 2,
          options.height - options.bottom
        );
      }

      ctx.restore();
    }

    function bubbleSnpDraw() {
      const x =
        options.left +
        yTitleTotalWidth +
        yLabelWidth +
        yLabelTickSpace +
        yTick +
        snpYSpace;

      const y = options.top + titleTotalHeight + bubbleHeight;

      let snpStep = 0;
      let linearColors = getLinearColors(
        options.densityColors,
        options.chrDataMax,
        options.chrDataMin
      );
      const tmpThresholdList = [];

      let highlighFont =
        options.highlight_label_size + "px " + options.highlight_label_font;

      ctx.save();
      options.data.forEach((item, i) => {
        // item.sort((a, b) => a.y - b.y);
        let color = options.colors[i % options.colors.length];
        snpStep += i ? perSnpWidthList[i - 1] : 0;

        if (options.is_density) {
          let lineX = x + snpStep + perSnpSpace * (1 + i);
          let lineY = y + snpBubbleSpace;
          ctx.fillStyle = options.snpColor;
          ctx.fillRect(
            lineX,
            lineY,
            perSnpWidthList[i],
            // perSnpWidthList[i] * xMaxPositionList[i],
            snpHeight
          );
          ctx.fill();
        }
        item.forEach((subItem, j) => {
          let circleX =
            x +
            snpStep +
            perSnpSpace +
            perSnpSpace * i +
            perSnpWidthList[i] * subItem.x;

          let circleY =
            y -
            (bubbleHeight * (subItem.y - pValueYMinFloor)) /
              (pValueYMaxCeil - pValueYMinFloor);

          ctx.beginPath();
          let tmpHighlightList = [];
          let scatterColor = color;
          let scatterSize = options.scatter_size;
          options.highlightList.forEach(value => {
            if (subItem.label.indexOf(value) !== -1) {
              tmpHighlightList.push(value);
            }
          });
          let minThreshold = Math.min(...thresholdList);
          if (
            options.is_signal &&
            thresholdList.length &&
            subItem.y >= minThreshold
          ) {
            tmpThresholdList.push({
              x: circleX,
              y: circleY,
              label: subItem.label
            });
          } else if (!tmpHighlightList.length) {
            ctx.beginPath();
            ctx.fillStyle = scatterColor;
            ctx.arc(circleX, circleY, scatterSize, 0, 2 * Math.PI);
            ctx.fill();
          }

          if (tmpHighlightList.length) {
            let x2 = 0,
              y2 = 0,
              locationObj = {},
              textAlign = "center",
              textBaseline = "alphabetic";
            if (subItem.highlightList && subItem.highlightList.length) {
              subItem.highlightList.forEach(grandItem => {
                let label = getCanvasFontArr(grandItem.label, highlighFont);
                let snpTotalWidth =
                  grandItem.snpX * perSnpWidthList[grandItem.snpIndex] +
                  perSnpWidthList
                    .slice(0, grandItem.snpIndex)
                    .reduce((pre, next) => pre + next, 0);

                x2 = x + grandItem.snpTime * perSnpSpace + snpTotalWidth;
                y2 = grandItem.y2 * options.height;
                highlightList.push({
                  circleX,
                  circleY,
                  textAlign,
                  highlighFont,
                  index: i,
                  subIndex: j,
                  labelW: label.width,
                  labelH: label.height,
                  x: x2 / options.width,
                  y: y2 / options.height,
                  label: grandItem.label,
                  snpX: grandItem.snpX,
                  snpTime: grandItem.snpTime,
                  snpIndex: grandItem.snpIndex,
                  textBaseline: grandItem.textBaseline
                });
              });
            } else {
              subItem.highlightList = [];
              tmpHighlightList.forEach(value => {
                let label = getCanvasFontArr(value, highlighFont);
                x2 =
                  circleX - label.width / 2 >= x &&
                  circleX + label.width / 2 <= x + bubbleWidth
                    ? circleX
                    : circleX - label.width / 2 < x
                    ? x + label.width / 2
                    : x + bubbleWidth - label.width / 2;
                y2 =
                  circleY - label.height - scatterSize > y - bubbleHeight
                    ? circleY - label.height - scatterSize
                    : circleY + label.height + scatterSize;
                textBaseline =
                  circleY - label.height - scatterSize > y - bubbleHeight
                    ? "alphabetic"
                    : "top";
                locationObj = getLabelLocation(
                  options.chrProportion,
                  perSnpWidthList,
                  perSnpSpace,
                  x2 - x
                );

                subItem.highlightList.push({
                  ...locationObj,
                  textBaseline,
                  label: value,
                  y2: y2 / options.height,
                  labelX: x2,
                  labelY: y2
                });

                highlightList.push({
                  circleX,
                  circleY,
                  textAlign,
                  highlighFont,
                  textBaseline,
                  ...locationObj,
                  index: i,
                  subIndex: j,
                  label: value,
                  labelW: label.width,
                  labelH: label.height,
                  x: x2 / options.width,
                  y: y2 / options.height
                });
              });
            }
          }
          if (options.is_density) {
            let lineX =
              x +
              snpStep +
              perSnpSpace +
              perSnpSpace * i +
              perSnpWidthList[i] * subItem.x;

            let lineY = y + snpBubbleSpace;
            ctx.beginPath();
            ctx.moveTo(lineX, lineY + snpHeight);
            ctx.lineTo(lineX, lineY);
            ctx.strokeStyle = linearColors(subItem.window_density);
            ctx.stroke();
          }
        });
      });
      ctx.restore();

      if (thresholdList.length) {
        ctx.save();
        thresholdList.forEach((item, i) => {
          let thresholdY =
            y -
            (bubbleHeight * (item - pValueYMinFloor)) /
              (pValueYMaxCeil - pValueYMinFloor);
          ctx.beginPath();
          ctx.moveTo(x, thresholdY);
          ctx.lineTo(x + bubbleWidth, thresholdY);
          ctx.lineWidth = options.threshold_line_width;
          ctx.strokeStyle = options.threshold_line_color;
          ctx.setLineDash(
            getBorder(
              options.threshold_line_style,
              options.threshold_line_width
            )
          );
          ctx.stroke();
        });
        ctx.restore();
      }

      ctx.save();
      tmpThresholdList.forEach(item => {
        ctx.beginPath();
        ctx.fillStyle = options.signal_scatter_color;
        ctx.arc(item.x, item.y, options.signal_scatter_size, 0, 2 * Math.PI);
        ctx.fill();
      });
      ctx.restore();
      ctx.save();
      highlightList.forEach(item => {
        if (options.is_highlight_label) {
          ctx.beginPath();
          ctx.strokeStyle = "#000";
          ctx.moveTo(item.circleX, item.circleY);
          ctx.lineTo(item.x * options.width, item.y * options.height);
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.fillStyle = options.highlight_scatter_color;
        ctx.arc(
          item.circleX,
          item.circleY,
          options.highlight_scatter_size,
          0,
          2 * Math.PI
        );
        ctx.fill();
        if (options.is_highlight_label) {
          ctx.font = highlighFont;
          ctx.textAlign = "center";
          ctx.textBaseline = item.textBaseline;
          ctx.fillStyle = options.highlight_label_color;
          ctx.fillText(
            item.label,
            item.x * options.width,
            item.y * options.height
          );
        }
      });
      ctx.restore();

      if (highlightList.length && options.is_highlight_label) {
        callback(options.data);
      }
    }

    function legendDraw() {
      if (!options.is_density) return;
      const x =
        options.width -
        options.right -
        legRectWdith -
        legLabelWidth -
        legLabelRectSpace;

      const y =
        options.top +
        titleTotalHeight +
        bubbleHeight / 2 -
        (legRectHeight * legLabelList.length) / 2;

      ctx.save();
      const gradient = ctx.createLinearGradient(
        x,
        y,
        x,
        y + legRectHeight * legLabelList.length
      );
      options.densityColors.forEach((item, i) => {
        gradient.addColorStop(i / (options.densityColors.length - 1), item);
      });
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, legRectWdith, legRectHeight * legLabelList.length);
      ctx.fill();

      legLabelList.forEach((item, i) => {
        ctx.font = legLabelFont;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = options.legend_label_color;
        ctx.fillText(
          item,
          x + legRectWdith + legLabelRectSpace,
          y + legRectHeight / 2 + legRectHeight * i
        );
      });

      ctx.restore();
    }

    function dragChange() {
      let lX = 0;
      let lY = 0;
      let tmpLX = 0;
      let tmpLY = 0;
      let currentLabel;
      canvas.onmousemove = e => {
        if (!highlightList.length || !options.is_highlight_label) return;

        if (options.isDrag) {
          let defaultX =
            options.left +
            yTitleTotalWidth +
            yLabelWidth +
            yLabelTickSpace +
            yTick +
            snpYSpace;
          let defaultY = options.top + titleTotalHeight;
          if (
            e.offsetX <=
              defaultX +
                (Math.ceil(currentLabel.labelW / 2) + currentLabel.dx) ||
            e.offsetX >=
              defaultX +
                bubbleWidth -
                (Math.ceil(currentLabel.labelW / 2) - currentLabel.dx) ||
            e.offsetY <= defaultY + currentLabel.labelH - currentLabel.dy ||
            e.offsetY >= defaultY + bubbleHeight - currentLabel.dy
            // e.offsetY <= defaultY + currentLabel.labelH  ||
            // e.offsetY >= defaultY + bubbleHeight
          )
            return;

          tmpLX = e.offsetX - lX;
          tmpLY = e.offsetY - lY;
          lX = e.offsetX;
          lY = e.offsetY;

          highlightList = [];
          currentLabel.y = currentLabel.y + tmpLY / options.height;

          let snpTotalWidth =
            currentLabel.snpX * perSnpWidthList[currentLabel.snpIndex] +
            perSnpWidthList
              .slice(0, currentLabel.snpIndex)
              .reduce((pre, next) => pre + next, 0);
          let x =
            defaultX +
            currentLabel.snpTime * perSnpSpace +
            snpTotalWidth +
            tmpLX;

          let locationObj = getLabelLocation(
            options.chrProportion,
            perSnpWidthList,
            perSnpSpace,
            x - defaultX
          );

          currentLabel.snpX = locationObj.snpX;
          currentLabel.snpIndex = locationObj.snpIndex;
          currentLabel.snpTime = locationObj.snpTime;

          let dragElIndex = options.data[currentLabel.index][
            currentLabel.subIndex
          ].highlightList.findIndex(item => item.label === currentLabel.label);
          options.data[currentLabel.index][currentLabel.subIndex].highlightList[
            dragElIndex
          ].snpX = currentLabel.snpX;
          options.data[currentLabel.index][currentLabel.subIndex].highlightList[
            dragElIndex
          ].snpIndex = currentLabel.snpIndex;
          options.data[currentLabel.index][currentLabel.subIndex].highlightList[
            dragElIndex
          ].snpTime = currentLabel.snpTime;
          options.data[currentLabel.index][currentLabel.subIndex].highlightList[
            dragElIndex
          ].y2 = currentLabel.y;

          ctx.clearRect(
            defaultX,
            defaultY,
            bubbleWidth + legRightSpace,
            bubbleHeight +
              (options.is_density ? snpHeight + snpBubbleSpace : snpXSpace)
          );
          bubbleSnpDraw();
          callback(options.data);
        } else {
          currentLabel = getMouseMoveLabel(
            highlightList,
            e.offsetX,
            e.offsetY,
            options.width,
            options.height
          );
          canvas.style.cursor = currentLabel ? "move" : "auto";
        }
      };
      canvas.onmousedown = e => {
        if (!highlightList.length || !options.is_highlight_label) return;
        currentLabel = getMouseMoveLabel(
          highlightList,
          e.offsetX,
          e.offsetY,
          options.width,
          options.height
        );
        if (currentLabel) {
          options.isDrag = true;
          lX = e.offsetX;
          lY = e.offsetY;

          let defaultX =
            options.left +
            yTitleTotalWidth +
            yLabelWidth +
            yLabelTickSpace +
            yTick +
            snpYSpace;

          let snpTotalWidth =
            currentLabel.snpX * perSnpWidthList[currentLabel.snpIndex] +
            perSnpWidthList
              .slice(0, currentLabel.snpIndex)
              .reduce((pre, next) => pre + next, 0);
          let x = defaultX + currentLabel.snpTime * perSnpSpace + snpTotalWidth;
          currentLabel.dx = e.offsetX - x;
          currentLabel.dy = options.height * currentLabel.y - e.offsetY;
        }
      };

      canvas.onmouseup = e => {
        lX = 0;
        lY = 0;
        tmpLX = 0;
        tmpLY = 0;
        currentLabel = null;
        options.isDrag = false;
      };
    }

    function init() {
      titleDraw();
      yAxisDraw();
      xAxisDraw();
      legendDraw();
      bubbleSnpDraw();
      dragChange();
    }
    init();
  }

  function manhattanCircular() {
    const canvas = document.querySelector(`#${options.circularId}`);
    canvas.width = options.width;
    canvas.height = options.height;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, options.width, options.height);
    const thresholdList = options.thresholdList;

    // let tmpThresholdValue = 0;
    // const tmpPValueYMax = Math.ceil(options.pValueYMax * 1.1);
    // if (thresholdList.length) {
    //   thresholdList.sort((a, b) => {
    //     return a - b;
    //   });

    //   tmpThresholdValue = thresholdList[thresholdList.length - 1];
    //   if (tmpThresholdValue > tmpPValueYMax) {
    //     options.pValueYMax = Number(tmpThresholdValue);
    //   }

    //   if (thresholdList[0] < options.pValueYMin) {
    //     options.pValueYMin = Number(thresholdList[0]);
    //   }
    // }

    const maxR = 10;
    const angle = 2 * Math.PI;

    const titleBubbleSpace = maxR + 5;
    const titleFont = options.main_title_size + "px " + options.main_title_font;
    const titleHeight = getCanvasFontArr(options.main_title, titleFont).height;

    const xLabelSpace = 10;
    const xLabelStyleList = [];
    const xLabelFont = options.x_label_size + "px " + options.x_label_font;

    options.chrProportion.forEach(item => {
      xLabelStyleList.push(getCanvasFontArr(item.chr, xLabelFont));
    });

    const xLabelHeight = xLabelStyleList[0].height;

    const yTick = 6;
    const yLabelSpace = 5;
    const yLabelDivide = 4;
    const yLabelList = [];
    // const pValueYMaxCeil =
    //   tmpPValueYMax > tmpThresholdValue
    //     ? tmpPValueYMax
    //     : Math.ceil(tmpThresholdValue);
    // const pValueYMinFloor =
    //   options.pValueYMin > 0 ? 0 : Math.floor(options.pValueYMin);
    // const pValueYMax = Number(options.pValueYMax);
    // const pValueYMin = Number(options.pValueYMin);
    // const tmpPValue = Math.abs(pValueYMax * 0.05);
    // const pValueYMaxCeil =
    //   pValueYMax + tmpPValue > 0
    //     ? Math.ceil(pValueYMax + tmpPValue)
    //     : Math.ceil(tmpPValue);

    // const pValueYMinFloor = pValueYMin >= 0 ? 0 : Math.floor(pValueYMin);
    const pValueYMax = Number(options.pValueYMax);
    const pValueYMaxZoomIn = 1.2 * pValueYMax;
    const pValueYMaxZoomOut = 0.2 * pValueYMax;
    const pValueYMin = Number(options.pValueYMin);
    const pValueYMinZoomIn = 1.2 * pValueYMin;
    let pValueYMaxCeil = 0;
    let pValueYMinFloor = 0;
    if (options.isLog10) {
      pValueYMinFloor = pValueYMin >= 0 ? 0 : Math.floor(pValueYMin);
      pValueYMaxCeil =
        pValueYMax * 1.05 > 0
          ? Math.ceil(pValueYMax * 1.05)
          : Math.ceil(pValueYMax * 0.05);
    } else {
      pValueYMaxCeil =
        pValueYMax >= 0
          ? pValueYMax === 0
            ? 0.1
            : pValueYMaxZoomIn < 0.1
            ? 0.1
            : Number(pValueYMaxZoomIn.toFixed(2))
          : pValueYMaxZoomOut < 0.1
          ? 0.1
          : Number(Math.abs(pValueYMaxZoomOut).toFixed(2));

      pValueYMinFloor =
        pValueYMin >= 0
          ? 0
          : Math.abs(pValueYMinZoomIn) < 0.1
          ? -0.1
          : Number(pValueYMinZoomIn.toFixed(2));
    }
    // const pValueYMaxCeil =
    //   pValueYMax >= 0
    //     ? pValueYMax === 0
    //       ? 0.1
    //       : pValueYMaxZoomIn < 0.1
    //       ? 0.1
    //       : Number(pValueYMaxZoomIn.toFixed(2))
    //     : pValueYMaxZoomOut < 0.1
    //     ? 0.1
    //     : Number(Math.abs(pValueYMaxZoomOut).toFixed(2));
    // const pValueYMinFloor =
    //   pValueYMin >= 0
    //     ? 0
    //     : Math.abs(pValueYMinZoomIn) < 0.1
    //     ? -0.1
    //     : Number(pValueYMinZoomIn.toFixed(2));

    const yLabelStep = (pValueYMaxCeil - pValueYMinFloor) / (yLabelDivide - 1);

    for (let i = 0; i < yLabelDivide; i++) {
      let value = pValueYMinFloor + i * yLabelStep;
      if (parseInt(value) !== value) {
        value = value.toFixed(2);
      }
      yLabelList.push(value);
    }

    const legRectWdith = 15;
    const legRectHeight = 20;
    const legLabelRectSpace = 5;
    const legRightSpace = 25;
    const legLabelStyleList = [];
    const legLabelList = [];
    const legDivide = 4;

    const legStep = (options.chrDataMax - options.chrDataMin) / (legDivide - 1);

    const legLabelFont =
      options.legend_label_size + "px " + options.legend_label_font;

    for (let i = 0; i < legDivide; i++) {
      let value = Math.ceil(options.chrDataMin + i * legStep);
      legLabelList.push(value);
      legLabelStyleList.push(getCanvasFontArr(value, legLabelFont));
    }

    const legLabelWidth = Math.max.apply(
      null,
      legLabelStyleList.map(item => item.width)
    );

    const legWidth = options.is_density
      ? legRectWdith + legLabelWidth + legLabelRectSpace + legRightSpace
      : 0;

    const tHeight = options.main_title ? titleHeight + titleBubbleSpace : 0;

    const w = options.width - options.left - options.right - legWidth;
    const h = options.height - options.top - options.bottom - tHeight;
    const width = w > h ? h : w;

    let restWidth = options.width - width - legWidth;
    let restHeight = options.height - width - tHeight;
    let topBottomH = options.top + options.bottom;
    let leftRightW = options.left + options.right;
    const top = restHeight * (options.top / topBottomH);
    const bottom = restHeight * (options.bottom / topBottomH);
    const left = restWidth * (options.left / leftRightW);
    const right = restWidth * (options.right / leftRightW);

    const polarWidth = width - xLabelHeight * 2 - xLabelSpace * 2;

    const densityOuterR = polarWidth / 2;
    const innerR = densityOuterR * 0.13;
    const densityWidth = innerR;
    const densityInnerR = densityOuterR - densityWidth;
    const densityArcSpace = densityOuterR * 0.08;
    const yHeight = densityOuterR - innerR - densityArcSpace - densityWidth;

    const snpAngleSpace = Math.PI / 36;
    const snpAngleTotal =
      2 * Math.PI - (Math.PI * options.chrProportion.length) / 36;

    // const bubbleTotal = options.data.reduce((total, item) => {
    //   return total + item.length;
    // }, 0);
    const proportionTotal = options.chrProportion.reduce((total, item) => {
      return total + item.proportion;
    }, 0);

    let linearColors = getLinearColors(
      options.densityColors,
      options.chrDataMax,
      options.chrDataMin
    );

    function titleDraw() {
      if (!options.main_title) return;
      ctx.save();
      ctx.font = titleFont;
      ctx.textAlign = "center";
      ctx.fillStyle = options.main_title_color;
      ctx.fillText(options.main_title, width / 2 + left, top + titleHeight);
      ctx.restore();
    }

    function legendDraw() {
      if (!options.is_density) return;
      const x =
        options.width -
        right -
        legRectWdith -
        legLabelWidth -
        legLabelRectSpace;
      //   -
      // legRightSpace;

      const y =
        top +
        tHeight +
        xLabelHeight +
        xLabelSpace +
        densityOuterR -
        (legRectHeight * legLabelList.length) / 2;

      ctx.save();
      const gradient = ctx.createLinearGradient(
        x,
        y,
        x,
        y + legRectHeight * legLabelList.length
      );

      options.densityColors.forEach((item, i) => {
        gradient.addColorStop(i / (options.densityColors.length - 1), item);
      });
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, legRectWdith, legRectHeight * legLabelList.length);
      ctx.fill();

      legLabelList.forEach((item, i) => {
        ctx.font = legLabelFont;
        ctx.textBaseline = "middle";
        ctx.fillStyle = options.legend_label_color;
        ctx.fillText(
          item,
          x + legRectWdith + legLabelRectSpace,
          y + legRectHeight / 2 + legRectHeight * i
        );
      });

      ctx.restore();
    }

    function circularDraw() {
      ctx.translate(width / 2 + left, width / 2 + top + tHeight);

      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = "#ccc";
      ctx.arc(0, 0, densityOuterR, 0, angle);
      ctx.stroke();

      ctx.beginPath();
      ctx.strokeStyle = "#ccc";
      ctx.arc(0, 0, densityInnerR, 0, angle);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      let stepAngle = 0;
      let xLabelAngle = 0;
      const tmpHighlightList = [];
      const tmpThresholdList = [];

      options.data.forEach((item, i) => {
        let currentSnpAngle =
          (snpAngleTotal * options.chrProportion[i].proportion) /
          proportionTotal;
        let preSnpAngle = i
          ? (snpAngleTotal * options.chrProportion[i - 1].proportion) /
            proportionTotal
          : 0;
        // let currentSnpAngle = (snpAngleTotal * item.length) / bubbleTotal;
        // let preSnpAngle = i
        //   ? (snpAngleTotal * options.data[i - 1].length) / bubbleTotal
        //   : 0;
        stepAngle +=
          snpAngleSpace / 2 + (i ? snpAngleSpace / 2 : 0) + preSnpAngle;

        xLabelAngle += (i ? snpAngleSpace : snpAngleSpace / 2) + preSnpAngle;

        let color = options.colors[i % options.colors.length];
        if (options.is_density) {
          ctx.save();
          ctx.beginPath();
          ctx.rotate(-Math.PI / 2 + stepAngle);
          ctx.strokeStyle = options.snpColor;
          ctx.lineWidth = densityWidth - 1;
          ctx.arc(
            0,
            0,
            densityInnerR + 1 + (densityWidth - 1) / 2,
            0,
            currentSnpAngle
            // currentSnpAngle * xMaxPositionList[i]
          );
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.save();
          ctx.beginPath();
          ctx.rotate(-Math.PI / 2 + stepAngle);
          ctx.strokeStyle = color;
          ctx.lineWidth = densityWidth - 1;
          ctx.arc(
            0,
            0,
            densityInnerR + 1 + (densityWidth - 1) / 2,
            0,
            currentSnpAngle
          );
          ctx.stroke();
          ctx.restore();
        }

        item.forEach((subItem, j) => {
          let scatterColor = color;
          let scatterSize = options.scatter_size;
          let currentAngle = stepAngle + currentSnpAngle * subItem.x;
          let y =
            -yHeight -
            innerR +
            (yHeight * (subItem.y - pValueYMinFloor)) /
              (pValueYMaxCeil - pValueYMinFloor);
          let highlightList = [];
          subItem.label.forEach(grandItem => {
            if (options.highlightList.indexOf(grandItem) !== -1) {
              highlightList.push(grandItem);
            }
          });

          let minThreshold = Math.min(...thresholdList);

          if (highlightList.length) {
            // scatterSize = options.highlight_scatter_size;
            // scatterColor = options.highlight_scatter_color;
            tmpHighlightList.push({
              y,
              label: highlightList,
              rotate: currentAngle
            });
          } else if (
            options.is_signal &&
            thresholdList.length &&
            subItem.y >= minThreshold
          ) {
            // scatterSize = options.signal_scatter_size;
            // scatterColor = options.signal_scatter_color;
            tmpThresholdList.push({
              y,
              label: subItem.label,
              rotate: currentAngle
            });
          } else {
            ctx.save();
            ctx.rotate(currentAngle);
            ctx.beginPath();
            ctx.fillStyle = scatterColor;
            ctx.arc(0, y, scatterSize, 0, angle);
            ctx.fill();
            ctx.restore();
          }

          if (options.is_density) {
            ctx.save();
            ctx.rotate(currentAngle);
            ctx.beginPath();
            ctx.moveTo(0, -yHeight - innerR - densityArcSpace);
            ctx.lineTo(0, -densityOuterR);
            ctx.strokeStyle = linearColors(subItem.window_density);
            ctx.stroke();
            ctx.restore();
          }
        });

        ctx.save();
        ctx.rotate(xLabelAngle + currentSnpAngle / 2);
        ctx.beginPath();
        ctx.font = xLabelFont;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = options.x_label_color;
        ctx.fillText(
          options.chrProportion[i].chr,
          0,
          -densityOuterR - xLabelSpace - xLabelHeight
        );
        ctx.restore();
      });
      ctx.restore();

      const yStep = yHeight / (yLabelList.length - 1);

      for (let i = 0; i < yLabelList.length; i++) {
        ctx.save();
        ctx.beginPath();
        ctx.strokeStyle = "#ccc";
        ctx.arc(0, 0, innerR + yStep * i, 0, angle);
        ctx.globalCompositeOperation = "destination-over";
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, -yHeight - innerR + yStep * i);
        ctx.lineTo(yTick, -yHeight - innerR + yStep * i);
        ctx.strokeStyle = "#000";
        ctx.stroke();

        ctx.textAlign = "end";
        ctx.textBaseline = "middle";
        ctx.fillStyle = options.y_label_color;
        ctx.font = options.y_label_size + "px " + options.y_label_font;
        ctx.fillText(
          yLabelList[i],
          -yLabelSpace,
          -yHeight - innerR + yStep * i
        );
        ctx.restore();
      }
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, -innerR);
      ctx.lineTo(0, -yHeight - innerR);
      ctx.strokeStyle = "#000";
      ctx.stroke();
      ctx.restore();

      if (thresholdList.length) {
        ctx.save();
        thresholdList.forEach((item, i) => {
          let arcY =
            innerR +
            (yHeight * (pValueYMaxCeil - item)) /
              (pValueYMaxCeil - pValueYMinFloor);

          ctx.beginPath();
          ctx.strokeStyle = "#ccc";
          ctx.lineWidth = options.threshold_line_width;
          ctx.strokeStyle = options.threshold_line_color;
          // ctx.globalCompositeOperation = "destination-over";
          ctx.setLineDash(
            getBorder(
              options.threshold_line_style,
              options.threshold_line_width
            )
          );
          ctx.arc(0, 0, arcY, 0, angle);
          ctx.stroke();
        });
        ctx.restore();
      }

      tmpThresholdList.forEach(item => {
        ctx.save();
        ctx.rotate(item.rotate);
        ctx.beginPath();
        ctx.fillStyle = options.signal_scatter_color;
        ctx.arc(0, item.y, options.signal_scatter_size, 0, angle);
        ctx.fill();
        ctx.restore();
      });

      tmpHighlightList.forEach(item => {
        ctx.save();
        ctx.rotate(item.rotate);
        ctx.beginPath();
        ctx.fillStyle = options.highlight_scatter_color;
        ctx.arc(0, item.y, options.highlight_scatter_size, 0, angle);
        ctx.fill();
        ctx.restore();
      });
    }

    function init() {
      titleDraw();
      legendDraw();
      circularDraw();
    }

    init();
  }

  function manhattanDensity() {
    const canvas = document.querySelector(`#${options.densityId}`);
    canvas.width = options.width;
    canvas.height = options.height;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, options.width, options.height);

    const xTitleFont = options.x_title_size + "px " + options.x_title_font;
    const xTitleHeight = getCanvasFontArr(options.x_title, xTitleFont).height;

    const xTick = 6;
    const xSnpSpace = 5;
    const xLabelSpace = 10;
    const xLabelDivide = 10;
    const xTitleLabelSpace = 10;
    const xLabelMax = Math.ceil(options.chrXMax);
    const xLabelMin = options.chrXMin > 0 ? 0 : Math.floor(options.chrXMin);
    const xLabelStep = (xLabelMax - xLabelMin) / (xLabelDivide - 1);

    const xLabelList = [];
    const xLabelStyleList = [];
    const xLabelFont = options.x_label_size + "px " + options.x_label_font;
    for (let i = 0; i < xLabelDivide; i++) {
      let value = xLabelMin + xLabelStep * i;
      if (parseInt(value) !== value) {
        value = value.toFixed(1);
      }
      let label = value + options.chrUnit;
      xLabelList.push(label);
      xLabelStyleList.push(getCanvasFontArr(label, xLabelFont));
    }
    const xLabelHeight = xLabelStyleList[0].height;
    const xLabelWidth = Math.max.apply(
      null,
      xLabelStyleList.map(item => item.width)
    );
    const xLabelRotateHeight =
      Math.sin((Math.PI * options.x_label_rotate) / 180) * xLabelWidth +
      Math.cos((Math.PI * options.x_label_rotate) / 180) * xLabelHeight;

    const perSnpSpace = 12;
    const yTitleFont = options.y_title_size + "px " + options.y_title_font;
    const yTitleWidth = getCanvasFontArr(options.y_title, yTitleFont).height;

    const yLabelSpace = 10;
    const yTitleLabelSpace = 10;
    const yLabelStyleList = [];

    const yLabelFont = options.y_label_size + "px " + options.y_label_font;
    options.chrProportion.forEach(item => {
      yLabelStyleList.push(getCanvasFontArr(item.chr, yLabelFont));
    });

    const yLabelWidth = Math.max.apply(
      null,
      yLabelStyleList.map(item => item.width)
    );

    const legDivide = 4;
    const legRectWdith = 15;
    const legRectHeight = 20;
    const legLabelRectSpace = 5;
    const legRightSpace = 25;
    const legLabelStyleList = [];
    const legLabelList = [];

    const legLabelFont =
      options.legend_label_size + "px " + options.legend_label_font;
    const legStep = (options.chrDataMax - options.chrDataMin) / (legDivide - 1);
    for (let i = 0; i < legDivide; i++) {
      let value = Math.ceil(options.chrDataMin + i * legStep);
      legLabelList.push(value);
      legLabelStyleList.push(getCanvasFontArr(value, legLabelFont));
    }

    const legLabelWidth = Math.max.apply(
      null,
      legLabelStyleList.map(item => item.width)
    );

    let linearColors = getLinearColors(
      options.densityColors,
      options.chrDataMax,
      options.chrDataMin
    );

    const yTitleTotalWidth = options.y_title
      ? yTitleWidth + yTitleLabelSpace
      : 0;
    const xTitleTotalHeight = options.x_title
      ? xTitleHeight + xTitleLabelSpace
      : 0;

    const width =
      options.width -
      options.left -
      options.right -
      yTitleTotalWidth -
      yLabelWidth -
      yLabelSpace -
      legRectWdith -
      legRightSpace -
      legLabelRectSpace -
      legLabelWidth;

    const height =
      options.height -
      options.top -
      options.bottom -
      xLabelRotateHeight -
      xLabelSpace -
      xTick -
      xSnpSpace -
      xTitleTotalHeight;

    function xAxisDraw() {
      if (options.x_title) {
        const x =
          width / 2 +
          options.left +
          yTitleTotalWidth +
          yLabelWidth +
          yLabelSpace;
        const y = options.top + xTitleHeight;

        ctx.save();
        ctx.font = xTitleFont;
        ctx.textAlign = "center";
        ctx.fillStyle = options.x_title_color;
        ctx.fillText(options.x_title, x, y);
        ctx.restore();
      }

      const x = options.left + yLabelWidth + yLabelSpace + yTitleTotalWidth;
      const y =
        options.top + xTitleHeight + xTitleLabelSpace + xLabelRotateHeight;

      const tickY = y + yLabelSpace;
      const xTickSpace = width / (xLabelDivide - 1);

      ctx.save();
      ctx.font = xLabelFont;
      ctx.fillStyle = options.x_label_color;
      ctx.textAlign = options.x_label_rotate ? "end" : "center";
      ctx.textBaseline =
        options.x_label_rotate === 90 ? "middle" : "alphabetic";
      xLabelList.forEach((item, i) => {
        let tickX = x + xTickSpace * i;
        ctx.save();
        ctx.translate(tickX, y);
        ctx.rotate((Math.PI * options.x_label_rotate) / 180);
        ctx.fillText(item, 0, 0);
        ctx.restore();

        ctx.beginPath();
        ctx.moveTo(tickX, tickY - 1);
        ctx.lineTo(tickX, tickY + xTick);
        ctx.stroke();
      });

      ctx.beginPath();
      ctx.moveTo(x, tickY);
      ctx.lineTo(x + width, tickY);
      ctx.globalCompositeOperation = "xor";
      ctx.stroke();
      ctx.restore();
    }

    function yAxisDraw() {
      if (options.y_title) {
        const titleX = options.top + height / 2 + xTitleTotalHeight;
        const titleY = options.left + yTitleWidth;

        ctx.save();
        ctx.rotate(-Math.PI / 2);
        ctx.textAlign = "center";
        ctx.font = yTitleFont;
        ctx.fillStyle = options.y_title_color;
        ctx.fillText(options.y_title, -titleX, titleY);
        ctx.restore();
      }

      const x = options.left + yTitleTotalWidth;
      const y =
        options.top +
        xTitleTotalHeight +
        xLabelRotateHeight +
        xLabelSpace +
        xTick +
        xSnpSpace;

      const snpHeight = Math.floor(
        height / options.chrProportion.length - perSnpSpace
      );

      options.chrProportion.forEach((item, i) => {
        let lineY = y + (snpHeight + perSnpSpace) * i + perSnpSpace;
        let currentWidth = width * options.chrProportion[i].proportion;
        ctx.save();
        ctx.font = yLabelFont;
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillStyle = options.y_label_color;
        ctx.fillText(item.chr, x + yLabelWidth, lineY + snpHeight / 2);
        ctx.restore();

        ctx.save();
        ctx.fillStyle = options.snpColor;
        ctx.fillRect(
          x + yLabelWidth + yLabelSpace,
          lineY,
          currentWidth,
          // xMaxPositionList[i] * width,
          snpHeight
        );
        ctx.fill();
        ctx.restore();

        options.data[i].forEach((subItem, j) => {
          let lineX = x + yLabelWidth + yLabelSpace + subItem.x * currentWidth;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(lineX, lineY);
          ctx.lineTo(lineX, lineY + snpHeight);
          ctx.strokeStyle = linearColors(subItem.window_density);
          ctx.stroke();
          ctx.restore();
        });
      });
      ctx.restore();
    }

    function legendDraw() {
      const x =
        options.width -
        options.right -
        legRectWdith -
        legLabelWidth -
        legLabelRectSpace;

      const y =
        height / 2 +
        xLabelRotateHeight +
        xLabelSpace +
        xTitleTotalHeight -
        (legRectHeight * legLabelList.length) / 2;

      ctx.save();
      const gradient = ctx.createLinearGradient(
        x,
        y,
        x,
        y + legRectHeight * legLabelList.length
      );
      options.densityColors.forEach((item, i) => {
        gradient.addColorStop(i / (options.densityColors.length - 1), item);
      });

      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, legRectWdith, legRectHeight * legLabelList.length);
      ctx.fill();

      legLabelList.forEach((item, i) => {
        ctx.font = legLabelFont;
        ctx.textBaseline = "middle";
        ctx.fillStyle = options.legend_label_color;
        ctx.fillText(
          item,
          x + legRectWdith + legLabelRectSpace,
          y + legRectHeight / 2 + legRectHeight * i
        );
      });
      ctx.restore();
    }

    function init() {
      xAxisDraw();
      yAxisDraw();
      legendDraw();
    }

    init();
  }

  if (options.plot_type === "normal") {
    manhattanNormal(options);
  } else if (options.plot_type === "circular") {
    manhattanCircular(options);
  } else if (options.plot_type === "density") {
    manhattanDensity(options);
  }
}

export default manhattanRender;
