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

    highlightList: [
      "MARC0062973",
      "MARC0085404",
      "ALGK0091448",
      "ALGM0041195",
      "CAHM0000185",
      "ALGF0100245",
      "INRA0048453"
    ],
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
    windowSizeMin: 0,
    windowSizeMax: 2,

    data: [
      [
        {
          x: 0,
          y: 0.478489927,
          label: "MARC0062973",
          textBaseline: "alphabetic",
          x2: 1.9634595550316782,
          y2: 0.5054019802300622
        },
        {
          x: 1,
          y: 0.418831439,
          label: "MARC0085290"
        },
        {
          x: 0.17531540404350154,
          y: 0.39582686,
          label: "MARC0085404"
        }
      ],
      [
        {
          x: 0,
          y: 0.917604899,
          label: "ASGA0047610"
        },
        {
          x: 0.9126520967233093,
          y: 0.337612247,
          label: "ASGA0047620"
        },
        {
          x: 1,
          y: 0.741864948,
          label: "ASGA0047625"
        }
      ],
      [
        {
          x: 0,
          y: 0.810830484,
          label: "ALGJ0062468"
        },
        {
          x: 0.6869434301595841,
          y: 0.952940486,
          label: "ALGL0064149"
        },
        {
          x: 1,
          y: 0.942396567,
          label: "ALGL0102004"
        }
      ],
      [
        {
          x: 1,
          y: 0.204757366,
          label: "MARC0046077"
        },
        {
          x: 0,
          y: 0.611935512,
          label: "MARC0046612"
        },
        {
          x: 0.19346632378787182,
          y: 0.771049756,
          label: "MARC0048336"
        }
      ],
      [
        {
          x: 0,
          y: 0.544825345,
          label: "ALGD0067341"
        },
        {
          x: 0.10358813050383195,
          y: 0.716621218,
          label: "ALGD0067348"
        },
        {
          x: 1,
          y: 0.28152858,
          label: "ALGD0067468"
        }
      ],
      [
        {
          x: 0,
          y: 0.989092561,
          label: "INRA0048453"
        },
        {
          x: 0.07606015801622563,
          y: 0.915283848,
          label: "INRA0048454"
        },
        {
          x: 1,
          y: 0.153902692,
          label: "INRA0048518"
        }
      ],
      [
        {
          x: 0,
          y: 0.751012562,
          label: "ALGA0088352"
        },
        {
          x: 1,
          y: 0.751924616,
          label: "ALGL0106798"
        },
        {
          x: 0.34209320366640716,
          y: 0.541300166,
          label: "ALGL0107031"
        }
      ],
      [
        {
          x: 0,
          y: 0.403118389,
          label: "ALGK0091441"
        },
        {
          x: 0.6900488875840853,
          y: 0.776577567,
          label: "ALGK0091448"
        },
        {
          x: 1,
          y: 0.857893353,
          label: "ALGK0091453"
        }
      ],
      [
        {
          x: 0,
          y: 0.528853377,
          label: "ALGE0094902"
        },
        {
          x: 0.9420254141451189,
          y: 0.256035042,
          label: "ALGE0094916"
        },
        {
          x: 1,
          y: 0.280296961,
          label: "ALGE0094920"
        }
      ],
      [
        {
          x: 0,
          y: 0.042056724,
          label: "ALGE0097188"
        },
        {
          x: 0.9816309594209165,
          y: 0.951087453,
          label: "ALGE0097680"
        },
        {
          x: 1,
          y: 0.747699387,
          label: "ALGE0097687"
        }
      ],
      [
        {
          x: 1,
          y: 0.811050027,
          label: "ALGA0111707"
        },
        {
          x: 0.26654745411815955,
          y: 0.500259633,
          label: "ALGE0120895"
        },
        {
          x: 0,
          y: 0.436004409,
          label: "MARC0028061"
        }
      ],
      [
        {
          x: 1,
          y: 0.849952803,
          label: "MARC0042755"
        },
        {
          x: 0,
          y: 0.814023503,
          label: "MARC0051705"
        },
        {
          x: 0.655700320758448,
          y: 0.680299175,
          label: "MARC0053267"
        }
      ],
      [
        {
          x: 0,
          y: 0.336217456,
          label: "ALGD0026402"
        },
        {
          x: 0.01962713384799213,
          y: 0.566386878,
          label: "ALGD0026433"
        },
        {
          x: 1,
          y: 0.333408494,
          label: "ALGD0027408"
        }
      ],
      [
        {
          x: 0,
          y: 0.136471819,
          label: "ALGK0030689"
        },
        {
          x: 0.06724417899141097,
          y: 0.40788871,
          label: "ALGK0030722"
        },
        {
          x: 1,
          y: 0.074448475,
          label: "ALGK0031314"
        }
      ],
      [
        {
          x: 0,
          y: 0.908530166,
          label: "ALGF0036452"
        },
        {
          x: 1,
          y: 0.948128829,
          label: "ALGI0113744"
        },
        {
          x: 0.1549280118307415,
          y: 0.909302688,
          label: "ALGM0037838"
        }
      ],
      [
        {
          x: 0,
          y: 0.443523157,
          label: "ALGM0041077"
        },
        {
          x: 0.06282124306657445,
          y: 0.239317587,
          label: "ALGM0041087"
        },
        {
          x: 1,
          y: 0.725042514,
          label: "ALGM0041195"
        }
      ],
      [
        {
          x: 0,
          y: 0.309567607,
          label: "ALGD0048711"
        },
        {
          x: 0.33210511048469776,
          y: 0.642991427,
          label: "ALGD0048717"
        },
        {
          x: 1,
          y: 0.767942973,
          label: "ALGD0048720"
        }
      ],
      [
        {
          x: 1,
          y: 0.496016368,
          label: "ALGE0054650"
        },
        {
          x: 0,
          y: 0.603411186,
          label: "ALGE0120617"
        },
        {
          x: 0.4079678320439746,
          y: 0.936400758,
          label: "MARC0052480"
        }
      ],
      [
        {
          x: 0,
          y: 0.895233093,
          label: "ALGF0100193"
        },
        {
          x: 0.9921399305524038,
          y: 0.76763015,
          label: "ALGF0100242"
        },
        {
          x: 1,
          y: 0.935531363,
          label: "ALGF0100245"
        }
      ],
      [
        {
          x: 0,
          y: 0.48895214,
          label: "CAHM0000185"
        }
      ]
    ],
    chrData: [
      [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
      ],
      [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
        0
      ],
      [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0
      ],
      [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [2, 0],
      [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 2
      ],
      [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
      ],
      [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
      ],
      [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1
      ],
      [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
      [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
      ],
      [
        0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        1, 0, 0, 0, 0, 0, 0, 0, 0, 0
      ],
      [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0
      ],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0],
      [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0
      ],
      [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        2
      ],
      [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2
      ],
      [
        0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
      ],
      [
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0
      ],
      [1]
    ],
    densityChrLabel: [
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12",
      "13",
      "14",
      "15",
      "16",
      "17",
      "18",
      "X",
      "Y"
    ]
  };
  options = {
    ...defaultOptions,
    ...options
  };

  function getLinearColors(colors, windowSizeMax, windowSizeMin) {
    let domain = [];
    let domainStep = (windowSizeMax - windowSizeMin) / (colors.length - 1);

    colors.forEach((item, i) => {
      let value = windowSizeMin + i * domainStep;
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

  function manhattanNormal() {
    const canvas = document.querySelector(`#${options.normalId}`);
    canvas.width = options.width;
    canvas.height = options.height;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, options.width, options.height);
    const highlightList = [];
    const thresholdList = options.thresholdList;
    // options.thresholdList.forEach(item => {
    //   if (options.isLog10) {
    //     item = -Math.log10(item);
    //   }
    //   thresholdList.push(item);
    // });

    if (thresholdList.length) {
      thresholdList.sort((a, b) => {
        return a - b;
      });

      if (thresholdList[thresholdList.length - 1] > options.pValueYMax) {
        options.pValueYMax = Number(thresholdList[thresholdList.length - 1]);
      }

      if (thresholdList[0] < options.pValueYMin) {
        options.pValueYMin = Number(thresholdList[0]);
      }
    }

    const maxR = 10;
    const spnHeight = 28;
    const perSpnSpace = maxR;
    const spnBubbleSpace = maxR + 5;
    const spnYSpace = 2 * maxR;
    const spnXSpace = 10;

    const titleBubbleSpace = maxR + 5;
    const titleFont = options.main_title_size + "px " + options.main_title_font;
    const titleHeight = getCanvasFontArr(options.main_title, titleFont).height;

    const xTick = 6;
    const xTitleLabelSpace = 10;
    const xLabelTickSpace = 5;
    const xLabelStyleList = [];
    const xLabelFont = options.x_label_size + "px " + options.x_label_font;

    options.densityChrLabel.forEach(item => {
      xLabelStyleList.push(getCanvasFontArr(item, xLabelFont));
    });

    const xLabelWidth = Math.max.apply(
      null,
      xLabelStyleList.map(item => item.width)
    );
    const xLabelHeight = xLabelStyleList[0].height;
    // const xLabelHeight = Math.max.apply(
    //   null,
    //   xLabelStyleList.map(item => item.height)
    // );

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
    const pValueYMaxCeil = Math.ceil(options.pValueYMax);
    const pValueYMinFloor =
      options.pValueYMin > 0 ? 0 : Math.floor(options.pValueYMin);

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
    const legStep =
      (options.windowSizeMax - options.windowSizeMin) / (legDivide - 1);

    const legLabelFont =
      options.legend_label_size + "px " + options.legend_label_font;
    for (let i = 0; i < legDivide; i++) {
      let value = options.windowSizeMin + i * legStep;
      if (parseInt(value) !== value) {
        value = value.toFixed(2);
      }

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
    const spnTotalHeight = options.is_density ? spnHeight + spnBubbleSpace : 0;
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
      spnYSpace -
      legTotalWidth;

    const bubbleHeight =
      options.height -
      options.top -
      options.bottom -
      titleTotalHeight -
      spnTotalHeight -
      spnXSpace -
      xTick -
      xLabelTickSpace -
      xLabelRotateHeight -
      xTitleTotalHeight;

    const perSpnWidthList = [];
    const bubbleTotal = options.data.reduce((total, item) => {
      return total + item.length;
    }, 0);

    const spnSpaceTotal = perSpnSpace * options.data.length;
    const realBubbleWidth = bubbleWidth - spnSpaceTotal;
    options.data.forEach(item => {
      let spnWidth = realBubbleWidth * (item.length / bubbleTotal);
      perSpnWidthList.push(spnWidth);
    });

    function titleDraw() {
      if (!options.main_title) return;
      const x =
        options.left +
        yTitleTotalWidth +
        yLabelWidth +
        yLabelTickSpace +
        yTick +
        spnYSpace +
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
      ctx.globalCompositeOperation = "source-over";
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
        spnYSpace;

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

      options.densityChrLabel.forEach((item, i) => {
        tickX += perSpnSpace;
        if (i) {
          tickX += perSpnWidthList[i - 1] / 2 + perSpnWidthList[i] / 2;
        } else {
          tickX += perSpnWidthList[i] / 2;
        }

        ctx.beginPath();
        ctx.moveTo(xAxisLineX + tickX, xAxisLineY);
        ctx.lineTo(xAxisLineX + tickX, xAxisLineY + xTick);
        ctx.globalCompositeOperation = "xor";
        ctx.stroke();
        ctx.save();
        ctx.translate(
          xAxisLineX + tickX,
          bubbleHeight +
            options.top +
            titleTotalHeight +
            spnTotalHeight +
            xLabelHeight +
            spnXSpace +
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
        ctx.fillText(item, xLabelX, 0);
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

    function bubbleSpnDraw() {
      const x =
        options.left +
        yTitleTotalWidth +
        yLabelWidth +
        yLabelTickSpace +
        yTick +
        spnYSpace;

      const y = options.top + titleTotalHeight + bubbleHeight;

      let spnStep = 0;
      let linearColors = getLinearColors(
        options.densityColors,
        options.windowSizeMax,
        options.windowSizeMin
      );

      let windowSizeDivide = Math.ceil(
        (options.chrXMax - options.chrXMin) / options.window_size
      );
      let highlighFont =
        options.highlight_label_size + "px " + options.highlight_label_font;
      options.data.forEach((item, i) => {
        let color = options.colors[i % options.colors.length];
        spnStep += i ? perSpnWidthList[i - 1] : 0;
        item.forEach((subItem, j) => {
          let circleX =
            x +
            spnStep +
            perSpnSpace +
            perSpnSpace * i +
            perSpnWidthList[i] * subItem.x;

          let circleY =
            y -
            (bubbleHeight * (subItem.y - pValueYMinFloor)) /
              (pValueYMaxCeil - pValueYMinFloor);

          ctx.beginPath();
          let scatterColor = color;
          let scatterSize = options.scatter_size;
          if (options.highlightList.indexOf(subItem.label) !== -1) {
            scatterSize = options.highlight_scatter_size;
            scatterColor = options.highlight_scatter_color;
            if (options.is_highlight_label) {
              let x2 = 0,
                y2 = 0,
                textAlign = "center",
                textBaseline = "alphabetic",
                label = getCanvasFontArr(subItem.label, highlighFont);

              if (subItem.x2 !== undefined) {
                textBaseline = subItem.textBaseline;
                x2 =
                  x +
                  spnStep +
                  perSpnSpace +
                  perSpnSpace * i +
                  perSpnWidthList[i] * subItem.x2;
                y2 =
                  y -
                  (bubbleHeight * (subItem.y2 - pValueYMinFloor)) /
                    (pValueYMaxCeil - pValueYMinFloor);
              } else {
                // TODO 当绘图容器宽高比较小时要是注意，可能会出现负值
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
                subItem.textBaseline = textBaseline;
                subItem.x2 =
                  (x2 - x - spnStep - perSpnSpace - perSpnSpace * i) /
                  perSpnWidthList[i];
                subItem.y2 =
                  ((y - y2) * (pValueYMaxCeil - pValueYMinFloor)) /
                    bubbleHeight +
                  pValueYMinFloor;
              }

              highlightList.push({
                index: i,
                subIndex: j,
                labelW: label.width,
                labelH: label.height,
                label: subItem.label,
                x: x2 / options.width,
                y: y2 / options.height,
                x2: subItem.x2,
                y2: subItem.y2,
                textBaseline: textBaseline
              });

              ctx.save();
              ctx.beginPath();
              ctx.lineWidth = 2;
              ctx.strokeStyle = "#555";
              ctx.moveTo(circleX, circleY);
              ctx.lineTo(x2, y2);
              ctx.stroke();
              ctx.restore();
              ctx.save();
              ctx.font = highlighFont;
              ctx.textAlign = textAlign;
              ctx.textBaseline = textBaseline;
              ctx.fillStyle = options.highlight_label_color;
              ctx.strokeStyle = options.highlight_label_color;
              ctx.fillText(subItem.label, x2, y2);
              ctx.restore();
            }
          } else if (
            options.is_signal &&
            thresholdList.length &&
            subItem.y >= thresholdList[0]
          ) {
            scatterSize = options.signal_scatter_size;
            scatterColor = options.signal_scatter_color;
          }
          ctx.beginPath();
          ctx.fillStyle = scatterColor;
          ctx.arc(circleX, circleY, scatterSize, 0, 2 * Math.PI);
          ctx.fill();
        });

        if (options.is_density) {
          options.chrData[i].forEach((subItem, j) => {
            let lineX =
              x +
              spnStep +
              perSpnSpace +
              perSpnSpace * i +
              (perSpnWidthList[i] * (j + 1)) / windowSizeDivide;

            let lineY = y + spnBubbleSpace;
            ctx.beginPath();
            ctx.moveTo(lineX, lineY + spnHeight);
            ctx.lineTo(lineX, lineY);
            ctx.strokeStyle = linearColors(subItem);
            ctx.stroke();
          });
        }
      });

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
        ctx.fillStyle = options.legend_label_color;
        ctx.textBaseline = "middle";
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
            spnYSpace;
          let defaultY = options.top + titleTotalHeight;

          tmpLX = e.offsetX - lX;
          tmpLY = lY - e.offsetY;
          lX = e.offsetX;
          lY = e.offsetY;

          let x =
            (perSpnWidthList[currentLabel.index] * currentLabel.x2 + tmpLX) /
            perSpnWidthList[currentLabel.index];

          let y =
            ((bubbleHeight * (currentLabel.y2 - pValueYMinFloor)) /
              (pValueYMaxCeil - pValueYMinFloor) +
              tmpLY) /
              bubbleHeight +
            pValueYMinFloor;

          currentLabel.x2 = x;
          currentLabel.y2 = y;
          options.data[currentLabel.index][currentLabel.subIndex].x2 = x;
          options.data[currentLabel.index][currentLabel.subIndex].y2 = y;
          ctx.clearRect(defaultX, defaultY, bubbleWidth, bubbleHeight);
          bubbleSpnDraw();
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
        }
      };

      canvas.onmouseup = e => {
        lX = 0;
        lY = 0;
        tmpLX = 0;
        tmpLY = 0;
        options.isDrag = false;
      };
    }

    function init() {
      titleDraw();
      yAxisDraw();
      xAxisDraw();
      bubbleSpnDraw();
      legendDraw();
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
    // options.thresholdList.forEach(item => {
    //   if (options.isLog10) {
    //     item = -Math.log10(item);
    //   }
    //   thresholdList.push(item);
    // });

    if (thresholdList.length) {
      thresholdList.sort((a, b) => {
        return a - b;
      });

      if (thresholdList[thresholdList.length - 1] > options.pValueYMax) {
        options.pValueYMax = Number(thresholdList[thresholdList.length - 1]);
      }

      if (thresholdList[0] < options.pValueYMin) {
        options.pValueYMin = Number(thresholdList[0]);
      }
    }

    const maxR = 10;
    const angle = 2 * Math.PI;

    const titleBubbleSpace = maxR + 5;
    const titleFont = options.main_title_size + "px " + options.main_title_font;
    const titleHeight = getCanvasFontArr(options.main_title, titleFont).height;

    const xLabelSpace = 10;
    const xLabelStyleList = [];
    const xLabelFont = options.x_label_size + "px " + options.x_label_font;

    options.densityChrLabel.forEach(item => {
      xLabelStyleList.push(getCanvasFontArr(item, xLabelFont));
    });

    // const xLabelHeight = Math.max.apply(
    //   null,
    //   xLabelStyleList.map(item => item.height)
    // );
    const xLabelHeight = xLabelStyleList[0].height;

    const yTick = 6;
    const yLabelSpace = 5;
    const yLabelDivide = 4;
    const yLabelList = [];
    const pValueYMaxCeil = Math.ceil(options.pValueYMax);
    const pValueYMinFloor =
      options.pValueYMin > 0 ? 0 : Math.floor(options.pValueYMin);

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

    const legStep =
      (options.windowSizeMax - options.windowSizeMin) / (legDivide - 1);

    const legLabelFont =
      options.legend_label_size + "px " + options.legend_label_font;

    for (let i = 0; i < legDivide; i++) {
      let value = options.windowSizeMin + i * legStep;
      if (parseInt(value) !== value) {
        value = value.toFixed(2);
      }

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
    const top =
      (options.height - width - tHeight) *
      (options.top / (options.top + options.bottom));
    const bottom =
      (options.height - width - tHeight) *
      (options.bottom / (options.top + options.bottom));
    const left =
      (options.width - width - legWidth) *
      (options.left / (options.left + options.right));
    const right =
      (options.width - width - legWidth) *
      (options.right / (options.left + options.right));
    // const top = (options.height - width - tHeight) / 2;
    // const left = (options.width - width - legWidth) / 2;

    const polarWidth = width - xLabelHeight * 2 - xLabelSpace * 2;
    // width - xLabelHeight * 2 - xLabelSpace * 2 - (w > h ? tHeight : legWidth);

    const densityOuterR = polarWidth / 2;
    const innerR = densityOuterR * 0.13;
    const densityWidth = innerR;
    const densityInnerR = densityOuterR - densityWidth;
    const densityArcSpace = densityOuterR * 0.08;
    const yHeight = densityOuterR - innerR - densityArcSpace - densityWidth;

    const spnAngleSpace = Math.PI / 36;
    const spnAngleTotal =
      2 * Math.PI - (Math.PI * options.densityChrLabel.length) / 36;

    const bubbleTotal = options.data.reduce((total, item) => {
      return total + item.length;
    }, 0);

    let linearColors = getLinearColors(
      options.densityColors,
      options.windowSizeMax,
      options.windowSizeMin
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
      ctx.beginPath();
      ctx.moveTo(0, -innerR);
      ctx.lineTo(0, -yHeight - innerR);
      ctx.strokeStyle = "#000";
      ctx.stroke();
      ctx.restore();

      ctx.save();
      let stepAngle = 0;
      let xLabelAngle = 0;
      let windowSizeDivide = Math.ceil(
        (options.chrXMax - options.chrXMin) / options.window_size
      );

      options.data.forEach((item, i) => {
        let currentSpnAngle = (spnAngleTotal * item.length) / bubbleTotal;
        let preSpnAngle = i
          ? (spnAngleTotal * options.data[i - 1].length) / bubbleTotal
          : 0;
        stepAngle +=
          spnAngleSpace / 2 + (i ? spnAngleSpace / 2 : 0) + preSpnAngle;

        xLabelAngle += (i ? spnAngleSpace : spnAngleSpace / 2) + preSpnAngle;

        let color = options.colors[i % options.colors.length];
        item.forEach((subItem, j) => {
          let scatterColor = color;
          let scatterSize = options.scatter_size;
          let currentAngle = stepAngle + currentSpnAngle * subItem.x;
          let y =
            -yHeight -
            innerR +
            (yHeight * (subItem.y - pValueYMinFloor)) /
              (pValueYMaxCeil - pValueYMinFloor);

          if (options.highlightList.indexOf(subItem.label) !== -1) {
            scatterSize = options.highlight_scatter_size;
            scatterColor = options.highlight_scatter_color;
          } else if (
            options.is_signal &&
            thresholdList.length &&
            subItem.y >= thresholdList[0]
          ) {
            scatterSize = options.signal_scatter_size;
            scatterColor = options.signal_scatter_color;
          }
          ctx.save();
          ctx.rotate(currentAngle);
          ctx.beginPath();
          ctx.fillStyle = scatterColor;
          ctx.arc(0, y, scatterSize, 0, angle);
          ctx.fill();
          ctx.restore();
        });
        if (options.is_density) {
          options.chrData[i].forEach((subItem, j) => {
            let currentAngle =
              stepAngle + (currentSpnAngle * (j + 1)) / windowSizeDivide;
            ctx.save();
            ctx.rotate(currentAngle);
            ctx.beginPath();
            ctx.moveTo(0, -yHeight - innerR - densityArcSpace);
            ctx.lineTo(0, -densityOuterR);
            ctx.strokeStyle = linearColors(subItem);
            ctx.stroke();
            ctx.restore();
          });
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
            currentSpnAngle
          );
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.rotate(xLabelAngle + currentSpnAngle / 2);
        ctx.beginPath();
        ctx.font = xLabelFont;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = options.x_label_color;
        ctx.fillText(
          options.densityChrLabel[i],
          0,
          -densityOuterR - xLabelSpace - xLabelHeight
        );
        ctx.restore();
      });
      ctx.restore();

      const yStep = yHeight / (yLabelList.length - 1);

      for (let i = 0; i < yLabelList.length; i++) {
        ctx.beginPath();
        ctx.strokeStyle = "#ccc";
        ctx.arc(0, 0, innerR + yStep * i, 0, angle);
        ctx.globalCompositeOperation = "destination-over";
        ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, -yHeight - innerR + yStep * i);
        ctx.lineTo(yTick, -yHeight - innerR + yStep * i);
        ctx.strokeStyle = "#000";
        ctx.globalCompositeOperation = "multiply";
        ctx.stroke();

        ctx.textAlign = "end";
        ctx.textBaseline = "middle";
        ctx.globalCompositeOperation = "multiply";
        ctx.fillStyle = options.y_label_color;
        ctx.font = options.y_label_size + "px " + options.y_label_font;
        ctx.fillText(
          yLabelList[i],
          -yLabelSpace,
          -yHeight - innerR + yStep * i
        );
        ctx.restore();
      }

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
          ctx.setLineDash(
            getBorder(
              options.threshold_line_style,
              options.threshold_line_width
            )
          );
          ctx.arc(0, 0, arcY, 0, angle);
          ctx.globalCompositeOperation = "destination-over";
          ctx.stroke();
        });
        ctx.restore();
      }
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
    const xSpnSpace = 5;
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

    const perSpnSpace = 12;
    const yTitleFont = options.y_title_size + "px " + options.y_title_font;
    const yTitleWidth = getCanvasFontArr(options.y_title, yTitleFont).height;

    const yLabelSpace = 10;
    const yTitleLabelSpace = 10;
    const yLabelStyleList = [];

    const yLabelFont = options.y_label_size + "px " + options.y_label_font;
    options.densityChrLabel.forEach(item => {
      yLabelStyleList.push(getCanvasFontArr(item, yLabelFont));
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
    const legStep =
      (options.windowSizeMax - options.windowSizeMin) / (legDivide - 1);
    for (let i = 0; i < legDivide; i++) {
      let value = options.windowSizeMin + i * legStep;
      if (parseInt(value) !== value) {
        value = value.toFixed(2);
      }

      legLabelList.push(value);
      legLabelStyleList.push(getCanvasFontArr(value, legLabelFont));
    }

    const legLabelWidth = Math.max.apply(
      null,
      legLabelStyleList.map(item => item.width)
    );

    let linearColors = getLinearColors(
      options.densityColors,
      options.windowSizeMax,
      options.windowSizeMin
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
      xSpnSpace -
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
        xSpnSpace;

      const spnHeight = Math.floor(
        height / options.densityChrLabel.length - perSpnSpace
      );

      const windowSizeDivide = Math.ceil(
        (options.chrXMax - options.chrXMin) / options.window_size
      );

      options.densityChrLabel.forEach((item, i) => {
        let lineY = y + (spnHeight + perSpnSpace) * i + perSpnSpace;
        ctx.save();
        ctx.font = yLabelFont;
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillStyle = options.y_label_color;
        ctx.fillText(item, x + yLabelWidth, lineY + spnHeight / 2);
        ctx.restore();

        options.chrData[i].forEach((value, j) => {
          let lineX =
            x +
            yLabelWidth +
            yLabelSpace +
            (width * (j + 1)) / windowSizeDivide;
          ctx.save();
          ctx.beginPath();
          ctx.lineWidth = options.window_size;
          ctx.moveTo(lineX, lineY);
          ctx.lineTo(lineX, lineY + spnHeight);
          // ctx.moveTo(lineX - options.window_size / 2, lineY);
          // ctx.lineTo(lineX - options.window_size / 2, lineY + spnHeight);
          ctx.strokeStyle = linearColors(value);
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
