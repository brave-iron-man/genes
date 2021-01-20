import React, { Component } from "react";
import * as am4core from "@amcharts/amcharts4/core";
import * as am4plugins_wordCloud from "@amcharts/amcharts4/plugins/wordCloud";
import am4themes_frozen from "@amcharts/amcharts4/themes/frozen";
import am4themes_amcharts from "@amcharts/amcharts4/themes/amcharts";
import am4themes_material from "@amcharts/amcharts4/themes/material";
import am4themes_spiritedaway from "@amcharts/amcharts4/themes/spiritedaway";
import am4themes_moonrisekingdom from "@amcharts/amcharts4/themes/moonrisekingdom";

import { Input, Select, Menu, Dropdown, Icon, message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentWord from "../common/plotCommon/UploadfileComponentWord";
import { storageFn, storageDel } from "../../utils/utils";
import { debounceOther } from "../../utils/tableMethods";
import { IconFontSymbol } from "../common/IconFontComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import { ChartSet } from "../common/plotCommon/SetComponent";
import { getShowTableResponse, getShowTable } from "../../utils/getShowTable";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import "../../style/InteStripBarplot";

const { Option } = Select;

const colorsName = {
  frozen: am4themes_frozen,
  amcharts: am4themes_amcharts,
  material: am4themes_material,
  spirit: am4themes_spiritedaway,
  moon: am4themes_moonrisekingdom
};

const colorArr = [
  {
    name: "方案一",
    value: "amcharts",
    icon: "icon-amcharts"
  },
  {
    name: "方案二",
    value: "spirit",
    icon: "icon-spirit"
  },
  {
    name: "方案三",
    value: "moon",
    icon: "icon-moon"
  },
  {
    name: "方案四",
    value: "material",
    icon: "icon-material"
  },
  {
    name: "方案五",
    value: "frozen",
    icon: "icon-frozen"
  }
];

class WordCloud extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      downloadUrl: "",
      project_id: "",
      tab: -1,
      plot_file_path: "",
      select: false,
      error: "",
      cloudFile: false,
      fileState: 0,
      submitState: 0,
      uploadState: false,
      chartData: [],
      submitTxt: "提交绘图",
      isFontweight: false,
      graphState: false,
      chartParam: {
        color_name: "amcharts",
        word_number: "200",
        word_length: "2",
        word_size: "80"
      },
      width: 0,
      height: 0
    };
    this.chartOpen = true;
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });

    if (storageFn("WordCloud")) {
      let plot = JSON.parse(storageFn("WordCloud"));
      this.chartOpen = plot.noState.chartOpen;
      this.setState(
        {
          ...plot.submit,
          ...plot.other
        },
        () => {
          this.resizeChange();
        }
      );
    } else {
      if (this.props.location.state) {
        // let project_id = this.props.location.state.project_id;
        // this.previewData(project_id);
      } else {
        this.resizeChange();
        // this.sampleFn();
      }
    }
  }

  previewData = project_id => {
    this.chartOpen = true;
    let { chartParam } = this.state;
    let param = {
      chartParam: chartParam
    };
    handleFetchPostJson("/plottool/common_result/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let { chartParam } = this.state;
        let param_data = res.data.param_data,
          chartData = res.data.plot_data.plot_data;
        for (let key in param_data) {
          let value = param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param["chartParam"][key] = value;
          }
        }
        this.setState(
          {
            ...param,
            submitState: 1,
            project_id: project_id,
            plot_file_path: data_file.path,
            tab: 1,
            chartData: chartData,
            isFontweight: true
          },
          () => {
            this.resizeChange();
          }
        );
      } else {
        message.warning(res.data.message);
      }
    });
  };

  resizeChange = () => {
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState(
          {
            width: clientWidth,
            height: clientHeight * 0.95
          },
          () => {
            this.createChart();
          }
        );
      }
    }
  };

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          cloudFile: false,
          submitState: 0,
          plot_file_path: this.props.args.path
        },
        () => {
          this.getCloudData(this.props.args.path);
        }
      );
    }
  }

  getCloudData = path => {
    getShowTableResponse(path).then(res => {
      let obj = getShowTable(res);
      this.setState(
        {
          ...obj
        },
        () => {
          this.timeOut = setTimeout(() => {
            this.setState({
              uploadState: false,
              error: ""
            });
          }, 3000);
        }
      );
    });
  };

  componentWillUnmount() {
    storageDel("tab");
    storageDel("WordCloud");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=RaceBarplot").then(
      res => {
        if (res.data.code === 2000) {
          const data = res.data.data;
          this.setState(
            {
              plot_file_path: data.data_path,
              downloadUrl: data.data_path,
              isFontweight: isFontweight,
              error: "",
              submitState: 0,
              chartData: res.data.json.plot_data || []
            },
            () => {
              this.resizeChange();
            }
          );
        } else {
          this.setState({
            downloadUrl: "",
            error: (res && res.data && res.data.message) || "示例文件出错啦"
          });
        }
      }
    );
  };

  showUpload = () => {
    this.setState({
      select: !this.state.select,
      error: ""
    });
  };

  fileTab = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(true);
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile: true
      });
    }
    this.setState({
      fileState: index,
      select: false
    });
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
    storageFn("tab", index.toString());
  };

  diagramFn = name => {
    if (!storageFn("token") || !this.chartOpen) return;
    const { graphState } = this.state;
    switch (name) {
      case "graph":
        this.setState({
          graphState: !graphState
        });
        break;
    }
  };

  formValueChange = (value, name, param) => {
    const { chartParam } = this.state;
    if (param === "chartParam") {
      chartParam[name] = value;
      this.createChart();
    }
    this.setState({
      chartParam: chartParam
    });
    this.updateFn();
  };

  createChart = () => {
    const { chartParam } = this.state;

    am4core.useTheme(colorsName[chartParam.color_name]);
    let chart = am4core.create("chartdiv", am4plugins_wordCloud.WordCloud);
    let series = chart.series.push(new am4plugins_wordCloud.WordCloudSeries());
    chart.padding(20, 20, 20, 20);

    series.accuracy = 4;
    series.step = 15;
    series.rotationThreshold = 0.7;
    series.maxCount = Number(chartParam.word_number);
    series.minWordLength = Number(chartParam.word_length);
    series.labels.template.margin(4, 4, 4, 4);
    series.maxFontSize = Number(chartParam.word_size);
    series.text =
      "Though yet of Hamlet our dear brother's death The memory be green, and that it us befitted To bear our hearts in grief and our whole kingdom To be contracted in one brow of woe, Yet so far hath discretion fought with nature That we with wisest sorrow think on him, Together with remembrance of ourselves. Therefore our sometime sister, now our queen, The imperial jointress to this warlike state, Have we, as 'twere with a defeated joy,-- With an auspicious and a dropping eye, With mirth in funeral and with dirge in marriage, In equal scale weighing delight and dole,-- Taken to wife: nor have we herein barr'd Your better wisdoms, which have freely gone With this affair along. For all, our thanks. Now follows, that you know, young Fortinbras, Holding a weak supposal of our worth, Or thinking by our late dear brother's death Our state to be disjoint and out of frame, Colleagued with the dream of his advantage, He hath not fail'd to pester us with message, Importing the surrender of those lands Lost by his father, with all bonds of law, To our most valiant brother. So much for him. Now for ourself and for this time of meeting: Thus much the business is: we have here writ To Norway, uncle of young Fortinbras,-- Who, impotent and bed-rid, scarcely hears Of this his nephew's purpose,--to suppress His further gait herein; in that the levies, The lists and full proportions, are all made Out of his subject: and we here dispatch You, good Cornelius, and you, Voltimand, For bearers of this greeting to old Norway; Giving to you no further personal power To business with the king, more than the scope Of these delated articles allow. Farewell, and let your haste commend your duty. Tis sweet and commendable in your nature, Hamlet,To give these mourning duties to your father: But, you must know, your father lost a father; That father lost, lost his, and the survivor bound In filial obligation for some term To do obsequious sorrow: but to persever In obstinate condolement is a course Of impious stubbornness; 'tis unmanly grief; It shows a will most incorrect to heaven, A heart unfortified, a mind impatient, An understanding simple and unschool'd: For what we know must be and is as common As any the most vulgar thing to sense, Why should we in our peevish opposition Take it to heart? Fie! 'tis a fault to heaven, A fault against the dead, a fault to nature, To reason most absurd: whose common theme Is death of fathers, and who still hath cried, From the first corse till he that died to-day, 'This must be so.' We pray you, throw to earth This unprevailing woe, and think of us As of a father: for let the world take note, You are the most immediate to our throne; And with no less nobility of love Than that which dearest father bears his son, Do I impart toward you. For your intent In going back to school in Wittenberg, It is most retrograde to our desire: And we beseech you, bend you to remain Here, in the cheer and comfort of our eye, Our chiefest courtier, cousin, and our son.";
    series.colors = new am4core.ColorSet();
    series.colors.passOptions = {}; // makes it loop
    series.angles = [0, -90];
    series.fontWeight = "700";

    // setInterval(function () {
    //   series.dataItems
    //     .getIndex(Math.round(Math.random() * (series.dataItems.length - 1)))
    //     .setValue("value", Math.round(Math.random() * 10));
    // }, 10000);

    let eles = document.querySelectorAll("[aria-labelledby$=-title]");
    eles.forEach(ele => {
      ele.style.visibility = "hidden";
    });
  };

  submitImg = () => {
    // if (!storageFn("token")) {
    //   this.props.args.showPopup(1);
    //   return false;
    // }
    // if (this.state.submitState !== 0) {
    //   return false;
    // }
    // let params = this.paramsFn();
    // this.setState({
    //   submitState: 2,
    //   submitTxt: "绘图中..."
    // });
    // handleFetchPostJson("/plottool/common_plot/", params).then(res => {
    //   if (res.data.code === 2000) {
    //     this.chartOpen = true;
    //     this.setState(
    //       {
    //         submitState: 1,
    //         submitTxt: "提交绘图",
    //         tab: 1,
    //         project_id: res.data.project_id,
    //         chartData: res.data.plot_data.plot_data || []
    //       },
    //       () => {
    //         this.saveArg();
    //         this.resizeChange();
    //       }
    //     );
    //   } else {
    //     this.setState({
    //       submitState: 0,
    //       submitTxt: "提交绘图"
    //     });
    //     message.error(res.data.message);
    //   }
    // });
  };

  paramsFn = () => {
    const params = {};
    const { chartParam, plot_file_path } = this.state;
    let plot_param = Object.assign({}, chartParam);
    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
    params["plot_name"] = "RaceBarplot";
    return params;
  };

  saveArg = () => {
    const { chartParam, chartData } = this.state;
    const stateValue = this.state;
    const plotparams = {
      submit: {
        chartParam: chartParam
      },
      other: {
        fileState: stateValue.fileState,
        graphState: stateValue.graphState,
        submitState: stateValue.submitState,
        project_id: stateValue.project_id,
        chartData: chartData,
        plot_file_path: stateValue.plot_file_path
      },
      noState: {
        chartOpen: this.chartOpen
      }
    };
    storageFn("WordCloud", JSON.stringify(plotparams));
  };

  updateFn = debounceOther(() => {
    // const { chartParam, project_id } = this.state;
    // let params = {};
    // params["project_id"] = project_id;
    // let plot_param = Object.assign({}, chartParam);
    // params["plot_param"] = plot_param;
    // handleFetchPut("/plottool/common_plot/", params).then(res => {
    //   if (res.data.code === 2000) {
    //     this.setState(
    //       {
    //         project_id: res.data.project_id,
    //         submitState: 1,
    //         tab: 1
    //       },
    //       () => {
    //         this.saveArg();
    //       }
    //     );
    //   } else {
    //     message.error(res.data.message);
    //   }
    // });
  });

  downloadButton = value => {
    const { width, height } = this.state;
    const svg_container = document.querySelector("#chartdiv");
    const svg = svg_container.querySelector("svg");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "交互词云图",
      type: value,
      size: [width, height]
    }).then(res => {
      window.location.href = res.data.file_url;
    });
  };

  callBackFile = (obj, success) => {
    if (success) {
      this.setState(
        {
          submitState: 0,
          uploadState: true,
          plot_file_path: obj.file_save_path,
          isFontweight: true,
          error: "文件上传成功"
        },
        () => {
          this.timeOut = setTimeout(() => {
            this.setState({
              error: "",
              uploadState: false
            });
          }, 3000);
        }
      );
    } else {
      this.setState({
        error: obj.error
      });
    }
  };
  render() {
    const {
      height,
      width,
      tab,
      plot_file_path,
      select,
      error,
      fileState,
      uploadState,
      submitState,
      submitTxt,
      isFontweight,
      chartParam
    } = this.state;

    const downMenu = (
      <Menu>
        <Menu.Item key="png">
          <a onClick={() => this.downloadButton("png")}>下载 PNG 图片</a>
        </Menu.Item>
        <Menu.Item key="jpg">
          <a onClick={() => this.downloadButton("jpg")}>下载 JPEG 图片</a>
        </Menu.Item>
        <Menu.Item key="pdf">
          <a onClick={() => this.downloadButton("pdf")}>下载 PDF 文件</a>
        </Menu.Item>
        <Menu.Item key="svg">
          <a onClick={() => this.downloadButton("svg")}>下载 SVG 文件</a>
        </Menu.Item>
      </Menu>
    );

    return (
      <div className="plot bar-plot">
        <div className="plot-content">
          <div className="plot-content-item1" style={{ position: "relative" }}>
            <div
              className="menu-down-container"
              style={{ right: "30px", top: "100px" }}
            >
              <Dropdown overlay={downMenu} placement="bottomCenter">
                <Icon
                  type="menu"
                  style={{
                    fontSize: "20px",
                    cursor: "pointer"
                  }}
                />
              </Dropdown>
            </div>
            <CloudTitleComponent
              helpBool={true}
              title="交互词云图"
              helpTitle="查看帮助"
            />
            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{ position: "relative" }}
            >
              <div className="plot-content-img-download">
                <div
                  id="chartdiv"
                  style={{ height: height, width: width, paddingTop: "50px" }}
                ></div>
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <UploadfileComponentWord
              tab={tab}
              downloadUrl={this.state.downloadUrl}
              plot_file_path={plot_file_path}
              showUpload={this.showUpload}
              select={select}
              fileTab={this.fileTab}
              callBackFile={this.callBackFile}
              fileState={fileState}
              uploadState={uploadState}
              error={error}
              submitState={submitState}
              submitTxt={submitTxt}
              submitImg={this.submitImg}
              isFontweight={isFontweight}
            />

            <AdjustmentContainer tab={tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.graphState}>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      图表颜色
                    </div>
                    <Select
                      value={chartParam.color_name}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "color_name", "chartParam")
                      }
                    >
                      {colorArr.map((item, index) => {
                        return (
                          <Option key={index} value={item.value}>
                            <span
                              style={{ position: "absolute", top: "-35px" }}
                            >
                              <IconFontSymbol
                                icon={item.icon}
                                style={{ fontSize: "100px" }}
                              />
                            </span>
                            <span style={{ marginRight: "110px" }}></span>
                            {item.name}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      最大单词数
                    </div>
                    <div className="chart-style-item2 new-right-element">
                      <Input
                        value={chartParam.word_number}
                        onChange={e =>
                          this.formValueChange(
                            e.target.value,
                            "word_number",
                            "chartParam"
                          )
                        }
                        className="caption-item2"
                      />
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      最小字符长度
                    </div>
                    <div className="chart-style-item2 new-right-element">
                      <Input
                        value={chartParam.word_length}
                        onChange={e =>
                          this.formValueChange(
                            e.target.value,
                            "word_length",
                            "chartParam"
                          )
                        }
                        className="caption-item2"
                      />
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      最大字号
                    </div>
                    <div className="chart-style-item2 new-right-element">
                      <Input
                        value={chartParam.word_size}
                        onChange={e =>
                          this.formValueChange(
                            e.target.value,
                            "word_size",
                            "chartParam"
                          )
                        }
                        className="caption-item2"
                      />
                    </div>
                  </div>
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default WordCloud;
