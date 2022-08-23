import React, { Component } from "react";
import Highcharts from "highcharts";
import Oldie from "highcharts/modules/oldie";
import Networkgraph from "highcharts/modules/networkgraph";
import Exporting from "highcharts/modules/exporting";
import { Input, Select, Switch, message } from "antd";
import {
  columnsData,
  storageFn,
  colorPrefix,
  fontSizeArr
} from "../../utils/utils";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import {
  setItem,
  getItem,
  removeItem,
  debounceOther
} from "../../utils/tableMethods";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import { TagSet, ThemeSet } from "../common/plotCommon/SetComponent";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import api from "../../fetch/fetch";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import "../../style/networkplot";

const { Option } = Select;
Exporting(Highcharts);
Oldie(Highcharts);
Networkgraph(Highcharts);

export default class Networkplot extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tab: 0, //图表切换0：图表数据，1：图表调整
      submitState: 0, //提交绘图0：提交，1：绘图中，2：禁止提交
      themeState: false, //主标题设置
      tagState: false, //X轴设置
      max_key: "", //最大值
      columns: [], //表格头部
      data: [], //表格内容
      series: [], //
      otherSeries: [], //
      plot_file_path: "", //文件路径
      submitTxt: "提交绘图",
      maintitle: "", //主标题
      maintitle_font: "Arial", //主标题字体;默认arial
      maintitle_fontsize: "14", //主标题字体大小;默认12
      maintitle_color: "#666666", //主标题颜色支持hex、rgba
      maintitle_colorrgb: "RGB(102, 102, 102)",
      show_class_set: false, //显示类别标签
      class_font: "Arial", //类别字体;默认
      class_fontsize: "12", //类别字号;默认12
      class_fontcolor: "#666666", //类别字体颜色
      class_fontcolorrgb: "RGB(102, 102, 102)",
      project_id: "", //项目ID
      maintitleFont: [
        { name: "Arial", value: "Arial" },
        { name: "Times New Roman", value: "Times New Roman" },
        { name: "Calibri", value: "Calibri" },
        { name: "verdana", value: "verdana" },
        { name: "宋体", value: "SimSun" },
        { name: "仿宋", value: "FangSong" },
        { name: "楷体", value: "KaiTi" },
        { name: "黑体", value: "SimHei" }
      ],
      maintitleFontsize: ["12", "13", "14", "15", "16"], //主标题字体大小;默认14
      chartOpen: false
    };
    this.chartInstance = null; //绘图实例
    this.project_state = "successed"; //绘图成功
  }

  componentDidMount() {
    // 刷新是调用调用原来的数据
    if (getItem("NetWorkPlot")) {
      this.setState(
        {
          ...getItem("NetWorkPlot").submit,
          ...getItem("NetWorkPlot").other
        },
        () => {
          this.highchartsFn();
        }
      );
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.setState({ project_id: project_id });
        this.previewData(project_id);
      } else {
        this.sampleFn();
      }
    }
    this.colorSelectWrap();
  }

  previewData = project_id => {
    handleFetchGet(
      `${cloudApi[location.pathname.split("/")[2]]}/${project_id}`
    ).then(res => {
      if (res.data.code === 2000) {
        let resource = res.data.result_list[0],
          param_data = res.data.result_list[1].para_list;
        this.barPlotYun(resource.return_data_path, param_data);
      } else {
        message.warning(res.data.message);
      }
    });
  };

  componentWillUnmount() {
    removeItem("NetWorkPlot");
    this.chartInstance = null;
  }

  // 绘图方法
  highchartsFn = () => {
    Highcharts.error = function () {
      this.project_state = "failed";
      Highcharts.charts[0].renderer
        .text("绘图失败，请重新绘图！")
        .attr({
          fill: "#FF5050",
          zIndex: 20
        })
        .css({
          fontSize: 20
        })
        .add()
        .align({
          align: "center",
          verticalAlign: "middle"
        });
    };
    Highcharts.setOptions({
      lang: {
        noData: "暂无数据",
        viewFullscreen: "全屏显示",
        downloadJPEG: "下载 JPEG 图片",
        downloadPDF: "下载 PDF 文件",
        downloadPNG: "下载 PNG 图片",
        downloadSVG: "下载 SVG 文件",
        printChart: "打印图表"
      }
    });
    this.project_state = "successed";
    var dafaultMenuItem =
      Highcharts.getOptions().exporting.buttons.contextButton.menuItems;
    Highcharts.addEvent(
      Highcharts.seriesTypes.networkgraph,
      "afterSetOptions",
      e => {
        var colors = Highcharts.getOptions().colors,
          i = 0,
          nodes = {};
        e.options.data.forEach(link => {
          if (link[0] === this.state.max_key) {
            nodes[this.state.max_key] = {
              id: this.state.max_key,
              marker: {
                radius: 20
              }
            };
            nodes[link[1]] = {
              id: link[1],
              marker: {
                radius: 10
              },
              color: colors[i++]
            };
          } else if (nodes[link[0]] && nodes[link[0]].color) {
            nodes[link[1]] = {
              id: link[1],
              color: nodes[link[0]].color
            };
          }
        });
        e.options.nodes = Object.keys(nodes).map(function (id) {
          return nodes[id];
        });
      }
    );

    this.chartInstance = Highcharts.chart("highcharts-network", {
      chart: {
        type: "networkgraph",
        height: "100%"
      },
      credits: {
        enabled: false
      },
      title: {
        text: this.state.maintitle,
        style: {
          color: this.state.maintitle_color,
          fontFamily: this.state.maintitle_font,
          fontSize: this.state.maintitle_fontsize + "px"
        }
      },
      exporting: {
        filename: "network",
        buttons: {
          contextButton: {
            menuItems: [
              dafaultMenuItem[0],
              dafaultMenuItem[3],
              dafaultMenuItem[4],
              dafaultMenuItem[5],
              dafaultMenuItem[6],
              dafaultMenuItem[1]
            ]
          }
        }
      },
      plotOptions: {
        networkgraph: {
          keys: ["from", "to"],
          layoutAlgorithm: {
            enableSimulation: true
          },
          dataLabels: {
            enabled: this.state.show_class_set,
            color: this.state.class_fontcolor,
            style: {
              fontFamily: this.state.class_font,
              fontSize: this.state.class_fontsize + "px"
            }
          }
        }
      },
      series: [
        {
          data: this.state.series
        }
      ],
      noData: {
        style: {
          fontWeight: "bold",
          fontSize: "15px",
          color: "#303030"
        }
      }
    });
  };

  colorSelectWrap = () => {
    // 主题颜色
    this.colorSelect(".theme-color", ".theme-color-colpick");
    // 显示类别设置
    this.colorSelect(".tag-class-color", ".tag-class-color-colpick");
  };
  //每次选择后颜色固定
  fixColor = val => {
    if (val === ".theme-color") {
      return colorPrefix(this.state.maintitle_color);
    } else if (val === ".tag-class-color") {
      return colorPrefix(this.state.class_fontcolor);
    }
  };

  // 颜色
  colorSelect = (val, el) => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        // 更新颜色
        if (val === ".theme-color") {
          this.setState(
            {
              maintitle_color: "#" + hex,
              maintitle_colorrgb:
                "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {
              this.chartInstance.title.update({
                style: {
                  color: this.state.maintitle_color
                }
              });
              this.updateFn();
            }
          );
        } else if (val === ".tag-class-color" && this.state.show_class_set) {
          this.setState(
            {
              class_fontcolor: "#" + hex,
              class_fontcolorgb:
                "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {
              this.chartInstance.update({
                plotOptions: {
                  networkgraph: {
                    dataLabels: {
                      color: this.state.class_fontcolor
                    }
                  }
                }
              });
              this.updateFn();
            }
          );
        }
        $(el).colpickHide();
      }
    });
  };

  //通过路径获取数据
  barPlotYun = path => {
    handleFetchPostJson(api.network_yun, { yun_data_path: path }).then(res => {
      if (res.data.code === 2000) {
        var data = columnsData(res.data);
        let params = {
          tab: 1,
          submitState: 1,
          series: res.data.plot_data.serials,
          categories: res.data.plot_data.category
        };
        this.setState(
          {
            ...params,
            data: data.data,
            uploadState: true,
            columns: data.columns,
            max_key: res.data.plot_data.max_key,
            series: res.data.plot_data.out_list,
            otherSeries: res.data.plot_data.out_list,
            plot_file_path: res.data.sample_filepath,
            chartOpen: true
          },
          () => {
            this.colorSelectWrap();
            this.highchartsFn();
          }
        );
      }
    });
  };

  //示例文件
  sampleFn = () => {
    handleFetchGet(cloudApi.NetWorkPlot).then(res => {
      if (res.data.code === 2000) {
        var data = columnsData(res.data);
        this.setState(
          {
            submitState: 0,
            columns: data.columns,
            data: data.data,
            max_key: res.data.plot_data.max_key,
            series: res.data.plot_data.out_list,
            otherSeries: res.data.plot_data.out_list,
            plot_file_path: res.data.sample_filepath
          },
          () => {
            this.highchartsFn();
          }
        );
      }
    });
  };

  // 图标数据
  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  // 图表调整切换
  diagramFn = name => {
    if (!storageFn("token") || !this.state.chartOpen) return;
    switch (name) {
      case "theme":
        if (this.state.themeState) {
          this.setState({
            themeState: false
          });
        } else {
          this.setState({
            themeState: true
          });
        }
        break;
      case "tag":
        if (this.state.tagState) {
          this.setState({
            tagState: false
          });
        } else {
          this.setState({
            tagState: true
          });
        }
        break;
    }
  };

  //主题标题
  themeFn = e => {
    if (e.target.value.length <= 12) {
      this.setState(
        {
          maintitle: e.target.value
        },
        () => {
          this.chartInstance.title.update({
            text: this.state.maintitle,
            style: {
              color: this.state.maintitle_color,
              fontFamily: this.state.maintitle_font,
              fontSize: this.state.maintitle_fontsize + "px"
            }
          });
          this.updateFn();
        }
      );
    }
  };

  //选择主题字体family
  themeFontFn = value => {
    this.setState(
      {
        maintitle_font: value
      },
      () => {
        this.chartInstance.title.update({
          style: {
            fontFamily: this.state.maintitle_font
          }
        });
        this.updateFn();
      }
    );
  };

  //选择主题字体大小
  themeFontsizeFn = value => {
    this.setState(
      {
        maintitle_fontsize: value
      },
      () => {
        this.chartInstance.title.update({
          style: {
            fontSize: this.state.maintitle_fontsize + "px"
          }
        });
        this.updateFn();
      }
    );
  };

  // 显示类别设置
  switchFn = val => {
    this.setState(
      {
        show_class_set: val
      },
      () => {
        this.chartInstance.update({
          plotOptions: {
            networkgraph: {
              dataLabels: {
                enabled: val
              }
            }
          }
        });
        this.updateFn();
      }
    );
  };

  //类别字体
  classFontFn = value => {
    this.setState(
      {
        class_font: value
      },
      () => {
        this.chartInstance.update({
          plotOptions: {
            networkgraph: {
              dataLabels: {
                style: {
                  fontFamily: value
                }
              }
            }
          }
        });
        this.updateFn();
      }
    );
  };

  //类别字号
  classFontsizeFn = value => {
    this.setState(
      {
        class_fontsize: value
      },
      () => {
        this.chartInstance.update({
          plotOptions: {
            networkgraph: {
              dataLabels: {
                style: {
                  fontSize: value + "px"
                }
              }
            }
          }
        });
        this.updateFn();
      }
    );
  };

  // 花瓣图参数
  paramsFn = () => {
    var params = {
      plot_filepath: this.state.plot_file_path,
      maintitle: this.state.maintitle,
      project_state: this.project_state,
      maintitle_font: this.state.maintitle_font,
      maintitle_fontsize: this.state.maintitle_fontsize,
      maintitle_color: this.state.maintitle_color,
      show_class_set: this.state.show_class_set,
      class_font: this.state.class_font,
      class_fontsize: this.state.class_fontsize,
      class_fontcolor: this.state.class_fontcolor
    };
    return params;
  };

  //保存参数
  saveArg = () => {
    var plotparams = {
      submit: this.paramsFn(),
      other: {
        tab: this.state.tab,
        data: this.state.data,
        series: this.state.series,
        columns: this.state.columns,
        max_key: this.state.max_key,
        fileState: this.state.fileState,
        themeState: this.state.themeState,
        tagState: this.state.tagState,
        project_id: this.state.project_id,
        otherSeries: this.state.otherSeries,
        submitState: this.state.submitState,
        maintitle_colorrgb: this.state.maintitle_colorrgb,
        class_fontcolorrgb: this.state.class_fontcolorrgb,
        chartOpen: this.state.chartOpen
      }
    };
    setItem("NetWorkPlot", plotparams);
  };

  //提交绘图
  submitImg = () => {
    this.setState(
      {
        series: this.state.otherSeries,
        submitState: 2,
        chartOpen: true
      },
      () => {
        this.highchartsFn();
        this.updateFn("submit");
      }
    );
  };

  //更新绘图
  updateFn = debounceOther(type => {
    var params;
    if (type[0] == "submit") {
      params = this.paramsFn();
    } else {
      params = Object.assign(this.paramsFn(), {
        project_id: this.state.project_id
      });
    }
    params.plot_filepath = this.state.plot_file_path;
    handleFetchPostJson(cloudApi.NetWorkPlot, params).then(res => {
      if (res.data.code === 2000) {
        this.setState(
          {
            project_id: res.data.project_id,
            submitState: 1,
            tab: 1
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  });

  findMost = arr => {
    if (!arr.length) return;
    if (arr.length === 1) return 1;
    let res = {};
    let maxName,
      maxNum = 0;
    // 遍历数组
    arr.forEach(item => {
      res[item] ? (res[item] += 1) : (res[item] = 1);
      if (res[item] > maxNum) {
        maxName = item;
        maxNum = res[item];
      }
    });
    return maxName;
  };

  callBackFile = (obj, type, originData) => {
    if (type == obj) {
      this.sampleFn();
    } else {
      this.setState({
        submitState: 0,
        dataSource: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path,

        max_key: this.findMost(originData.show_data.flat(Infinity)),
        series: originData.show_data,
        otherSeries: originData.show_data
      });
    }
  };

  render() {
    return (
      <div className="plot network-plot">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            <CloudTitleComponent helpBool={true} />
            <div className="plot-content-img-box">
              {/* 展示绘图 */}
              <div className="plot-content-img-download">
                <div id="highcharts-network" className="plot-area"></div>
              </div>
            </div>
          </div>
          {/* 右侧内容 */}
          <div className="plot-content-item2">
            {/* 图表头部切换 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={this.state.tab} />

            {/* 文件上传 */}
            <ReconstructionUploadComponent
              tab={this.state.tab}
              plot_file_path={this.state.plot_file_path}
              callBackFile={this.callBackFile}
              columns={this.state.columns}
              data={this.state.data}
              submitState={this.state.submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />

            <AdjustmentContainer tab={this.state.tab}>
              <ul className="tab-right-ul">
                {/* 主标题设置 */}
                <ThemeSet
                  themeState={this.state.themeState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.state.chartOpen}
                />
                <ItemListContainer tips={this.state.themeState}>
                  <div className="third-title">文本样式</div>
                  {/* 标题 */}
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={this.state.maintitle}
                      onChange={this.themeFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.maintitle_font}
                      onChange={this.themeFontFn}
                      className="family-item2"
                    >
                      {this.state.maintitleFont.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={this.state.maintitle_fontsize}
                      onChange={this.themeFontsizeFn}
                      className="size-item2"
                    >
                      {fontSizeArr.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      {/* 颜色 */}
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: this.state.maintitle_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.maintitle_colorrgb}
                        </div>
                        <div className="theme-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move theme-color-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* 标签设置 */}
                <TagSet
                  tagState={this.state.tagState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.state.chartOpen}
                />
                <ItemListContainer tips={this.state.tagState}>
                  {/* 显示类别设置 */}
                  <div className="third-title">
                    <span>显示类别设置</span>
                    <Switch
                      checked={this.state.show_class_set}
                      onChange={this.switchFn}
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.class_font}
                      disabled={this.state.show_class_set ? false : true}
                      onChange={this.classFontFn}
                      className="family-item2"
                    >
                      {this.state.maintitleFont.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={this.state.class_fontsize}
                      disabled={this.state.show_class_set ? false : true}
                      onChange={this.classFontsizeFn}
                      className="size-item2"
                    >
                      {fontSizeArr.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 颜色 */}
                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: this.state.class_fontcolor }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.class_fontcolorrgb}
                        </div>
                        <div
                          className={`tag-class-color color-template-icon${
                            this.state.show_class_set ? " show" : " hide"
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                        <div
                          className={`color-template-icon${
                            this.state.show_class_set ? " hide" : " not-allowed"
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize tag-class-color-colpick"></div>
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
