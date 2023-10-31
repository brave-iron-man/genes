import React, { Component } from 'react';
import Highcharts from 'highcharts';
import Dependencywheel from 'highcharts/modules/dependency-wheel';
import Sankey from 'highcharts/modules/sankey';
import Oldie from 'highcharts/modules/oldie';
import Exporting from 'highcharts/modules/exporting';
import { Input, Select } from 'antd';
import {
  columnsData,
  storageFn,
  colorPrefix,
  fontSizeArr,
} from '../../utils/utils';
import {
  setItem,
  getItem,
  removeItem,
  debounceOther,
} from '../../utils/tableMethods';
import {
  discreteColorsArr,
  CloudTitleComponent,
  ChartColorsComponent,
  discreteColorsCollection,
} from '../common/plotCommon/PlotComponent';
import ChartTitleComponent from '../common/plotCommon/ChartTitleComponent';
import ReconstructionUploadComponent from '../common/plotCommon/ReconstructionUploadComponent';
import {
  AdjustmentContainer,
  ItemListContainer,
} from '../common/plotCommon/AdjustmentContainer';
import { ChartSet, TagSet, ThemeSet } from '../common/plotCommon/SetComponent';
import { handleFetchPostJson, handleFetchGet } from '../../request/request';
import api from '../../fetch/fetch';
import cloudApi from '../../fetch/newCloudPlot';
import $ from 'jquery';

const { Option } = Select;
Exporting(Highcharts);
Sankey(Highcharts);
Oldie(Highcharts);
Dependencywheel(Highcharts);

export default class Chordplot extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tab: 0, //图表切换0：图表数据，1：图表调整
      submitState: 0, //提交绘图0：提交，1：绘图中，2：禁止提交
      chartState: false,
      themeState: false, //主标题设置
      tagState: false, //X轴设置
      columns: [], //表格头部
      data: [], //表格内容
      series: [], //
      otherSeries: [], //
      plot_file_path: '', //文件路径
      color_name: 'JAMA',
      maintitle: '', //主标题
      maintitle_font: 'Arial', //主标题字体;默认arial
      maintitle_fontsize: '14', //主标题字体大小;默认12
      maintitle_color: '#666666', //主标题颜色支持hex、rgba
      maintitle_colorrgb: 'RGB(102, 102, 102)',
      class_font: 'Arial', //类别字体;默认
      class_fontsize: '12', //类别字号;默认12
      class_fontcolor: '#666666', //类别字体颜色
      class_fontcolorrgb: 'RGB(102, 102, 102)',
      project_id: '', //项目ID
      maintitleFont: [
        { name: 'Arial', value: 'Arial' },
        { name: 'Times New Roman', value: 'Times New Roman' },
        { name: 'Calibri', value: 'Calibri' },
        { name: 'verdana', value: 'verdana' },
        { name: '宋体', value: 'SimSun' },
        { name: '仿宋', value: 'FangSong' },
        { name: '楷体', value: 'KaiTi' },
        { name: '黑体', value: 'SimHei' },
      ],
      maintitleFontsize: [
        '6',
        '7',
        '8',
        '9',
        '10',
        '11',
        '12',
        '13',
        '14',
        '15',
        '16',
      ],
      chartOpen: false, //主标题字体大小;默认14
    };
    this.chartInstance = null; //绘图实例
    this.project_state = 'successed'; //绘图成功
  }

  componentDidMount() {
    if (getItem('ChordPlot')) {
      this.setState(
        {
          updateState: 2,
          ...getItem('ChordPlot').submit,
          ...getItem('ChordPlot').other,
        },
        () => {
          this.highchartsFn();
        }
      );
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.setState({
          project_id: project_id,
        });
        this.previewData(project_id);
      } else {
        this.sampleFn();
      }
    }
    this.colorSelectWrap();
  }

  previewData = (project_id) => {
    handleFetchGet(
      `${cloudApi[location.pathname.split('/')[2]]}/${project_id}`
    ).then((res) => {
      if (res.data.code === 2000) {
        let resource = res.data.result_list[0],
          param_data = res.data.result_list[1].para_list;
        this.barPlotYun(resource.return_data_path, param_data);
      } else {
        message.warning(res.data.message);
      }
    });
  };

  //通过路径获取数据
  barPlotYun = (path, param_data) => {
    handleFetchPostJson(api.chorplot_yun, { yun_data_path: path }).then(
      (res) => {
        var data = columnsData(res.data);
        let params = {
          submitState: 1,
          series: res.data.plot_data.serials,
          categories: res.data.plot_data.category,
        };
        param_data.forEach((item) => {
          params[item.en_name] = item.value;
        });
        this.setState(
          {
            ...params,
            tab: 1,
            data: data.data,
            columns: data.columns,
            series: res.data.plot_data,
            otherSeries: res.data.plot_data,
            plot_file_path: res.data.sample_filepath,
            chartOpen: true,
          },
          () => {
            this.saveArg();
            this.highchartsFn();
            this.updateFn();
            this.colorSelectWrap();
          }
        );
      }
    );
  };

  componentWillUnmount() {
    removeItem('ChordPlot');
    this.chartInstance = null;
  }

  // 绘图方法
  highchartsFn = () => {
    let { color_name } = this.state;
    Highcharts.error = function () {
      this.project_state = 'failed';
      Highcharts.charts[0].renderer
        .text('绘图失败，请重新绘图！')
        .attr({
          fill: '#FF5050',
          zIndex: 20,
        })
        .css({
          fontSize: 20,
        })
        .add()
        .align({
          align: 'center',
          verticalAlign: 'middle',
        });
    };
    Highcharts.setOptions({
      lang: {
        noData: '暂无数据',
        viewFullscreen: '全屏显示',
        downloadJPEG: '下载 JPEG 图片',
        downloadPDF: '下载 PDF 文件',
        downloadPNG: '下载 PNG 图片',
        downloadSVG: '下载 SVG 文件',
        printChart: '打印图表',
      },
    });
    this.project_state = 'successed';
    var dafaultMenuItem =
      Highcharts.getOptions().exporting.buttons.contextButton.menuItems;
    this.chartInstance = Highcharts.chart('highcharts-chord', {
      chart: {
        type: 'dependencywheel',
      },
      credits: {
        enabled: false,
      },
      title: {
        text: this.state.maintitle,
        style: {
          color: this.state.maintitle_color,
          fontFamily: this.state.maintitle_font,
          fontSize: this.state.maintitle_fontsize + 'px',
        },
      },
      colors: discreteColorsCollection[color_name],
      exporting: {
        filename: 'chord',
        buttons: {
          contextButton: {
            menuItems: [
              dafaultMenuItem[0],
              dafaultMenuItem[3],
              dafaultMenuItem[4],
              dafaultMenuItem[5],
              dafaultMenuItem[6],
              dafaultMenuItem[1],
            ],
          },
        },
      },
      plotOptions: {
        dependencywheel: {
          keys: ['from', 'to', 'weight'],
          dataLabels: {
            enabled: true,
            color: this.state.class_fontcolor,
            style: {
              fontFamily: this.state.class_font,
              fontSize: this.state.class_fontsize + 'px',
            },
            textPath: {
              enabled: true,
              attributes: {
                dy: 5,
              },
            },
            distance: 20,
          },
          size: '60%',
        },
      },
      series: [
        {
          data: this.state.series,
        },
      ],
      noData: {
        style: {
          fontWeight: 'bold',
          fontSize: '15px',
          color: '#303030',
        },
      },
    });
  };

  colorSelectWrap = () => {
    // 主题颜色
    this.colorSelect('.theme-color', '.theme-color-colpick');
    // 显示类别设置
    this.colorSelect('.tag-class-color', '.tag-class-color-colpick');
  };
  //每次选择后颜色固定
  fixColor = (val) => {
    if (val === '.theme-color') {
      return colorPrefix(this.state.maintitle_color);
    } else if (val === '.tag-class-color') {
      return colorPrefix(this.state.class_fontcolor);
    }
  };

  // 颜色
  colorSelect = (val, el) => {
    $(val).colpick({
      layout: 'rgbhex',
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        // 更新颜色
        if (val === '.theme-color') {
          this.setState(
            {
              maintitle_color: '#' + hex,
              maintitle_colorrgb:
                'RGB(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ')',
            },
            () => {
              this.chartInstance.title.update({
                style: {
                  color: this.state.maintitle_color,
                },
              });
              this.updateFn();
            }
          );
        } else if (val === '.tag-class-color') {
          this.setState(
            {
              class_fontcolor: '#' + hex,
              class_fontcolorgb:
                'RGB(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ')',
            },
            () => {
              this.highchartsFn();
              this.updateFn();
            }
          );
        }
        $(el).colpickHide();
      },
    });
  };

  //示例文件
  sampleFn = () => {
    handleFetchGet(cloudApi.ChordPlot).then((res) => {
      var data = columnsData(res.data);
      this.setState(
        {
          submitState: 0,
          data: data.data,
          columns: data.columns,
          series: res.data.plot_data,
          otherSeries: res.data.plot_data,
          plot_file_path: res.data.sample_filepath,
        },
        () => {
          this.highchartsFn();
        }
      );
    });
  };

  // 图标数据
  tabFn = (index) => {
    this.setState({
      tab: index,
    });
  };

  // 图表调整切换
  diagramFn = (name) => {
    if (!storageFn('token') || !this.state.chartOpen) return;
    switch (name) {
      case 'graph':
        this.setState({
          chartState: !this.state.chartState,
        });
        break;
      case 'theme':
        if (this.state.themeState) {
          this.setState({
            themeState: false,
          });
        } else {
          this.setState({
            themeState: true,
          });
        }
        break;
      case 'tag':
        if (this.state.tagState) {
          this.setState({
            tagState: false,
          });
        } else {
          this.setState({
            tagState: true,
          });
        }
        break;
    }
  };

  selectChange = (value, type) => {
    this.setState(
      {
        [type]: value,
      },
      () => {
        this.highchartsFn();
        this.updateFn();
      }
    );
  };

  //主题标题
  themeFn = (e) => {
    if (e.target.value.length <= 12) {
      this.setState(
        {
          maintitle: e.target.value,
        },
        () => {
          this.chartInstance.title.update({
            text: this.state.maintitle,
            style: {
              color: this.state.maintitle_color,
              fontFamily: this.state.maintitle_font,
              fontSize: this.state.maintitle_fontsize + 'px',
            },
          });
          this.updateFn();
        }
      );
    }
  };

  //选择主题字体family
  themeFontFn = (value) => {
    this.setState(
      {
        maintitle_font: value,
      },
      () => {
        this.chartInstance.title.update({
          style: {
            fontFamily: this.state.maintitle_font,
          },
        });
        this.updateFn();
      }
    );
  };

  //选择主题字体大小
  themeFontsizeFn = (value) => {
    this.setState(
      {
        maintitle_fontsize: value,
      },
      () => {
        this.chartInstance.title.update({
          style: {
            fontSize: this.state.maintitle_fontsize + 'px',
          },
        });
        this.updateFn();
      }
    );
  };

  //类别字体
  classFontFn = (value) => {
    this.setState(
      {
        class_font: value,
      },
      () => {
        this.highchartsFn();
        this.updateFn();
      }
    );
  };

  //类别字号
  classFontsizeFn = (value) => {
    this.setState(
      {
        class_fontsize: value,
      },
      () => {
        this.chartInstance.update({
          series: [
            {
              dataLabels: {
                style: {
                  fontSize: value,
                },
              },
            },
          ],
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
      class_font: this.state.class_font,
      class_fontsize: this.state.class_fontsize,
      class_fontcolor: this.state.class_fontcolor,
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
        chartState: this.state.chartState,
        themeState: this.state.themeState,
        tagState: this.state.tagState,
        project_id: this.state.project_id,
        otherSeries: this.state.otherSeries,
        submitState: this.state.submitState,
        maintitle_colorrgb: this.state.maintitle_colorrgb,
        class_fontcolorrgb: this.state.class_fontcolorrgb,
        plot_file_path: this.state.plot_file_path,
        chartOpen: this.state.chartOpen,
      },
    };
    setItem('ChordPlot', plotparams);
  };

  //提交绘图
  submitImg = () => {
    this.setState(
      {
        series: this.state.otherSeries,
        submitState: 2,
        tab: 1,
        chartOpen: true,
      },
      () => {
        this.highchartsFn();
        this.updateFn('submit');
      }
    );
  };

  //更新绘图
  updateFn = debounceOther((type) => {
    let params;
    if (type[0] == 'submit') {
      params = this.paramsFn();
    } else {
      params = Object.assign(this.paramsFn(), {
        project_id: this.state.project_id,
      });
    }

    handleFetchPostJson(cloudApi.ChordPlot, params).then((res) => {
      this.setState(
        {
          project_id: res.data.project_id,
          submitState: 1,
        },
        () => {
          this.saveArg();
        }
      );
    });
  });

  callBackFile = (obj, type, originData) => {
    if (type == obj) {
      this.sampleFn();
    } else {
      let plot_data = [];
      originData.show_data.forEach((item, index) => {
        if (index > 0) {
          originData.show_data[0].forEach((data, i) => {
            if (i > 0) {
              let arr = [];
              arr[0] = item[0];
              arr[1] = data;
              arr[2] = Number(item[i]);
              plot_data.push(arr);
            }
          });
        }
      });
      console.log(plot_data);
      this.setState({
        submitState: 0,
        data: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path,

        series: plot_data,
        otherSeries: plot_data,
      });
    }
  };

  render() {
    let {
      color_name,
      submitState,
      plot_file_path,
      columns,
      data,
      tab,
      chartOpen,
      chartState,
      tagState,
      class_font,
      class_fontcolor,
      class_fontcolorrgb,
      class_fontsize,
      themeState,
      maintitle,
      maintitleFont,
      maintitle_color,
      maintitle_colorrgb,
      maintitle_font,
      maintitle_fontsize,
    } = this.state;

    return (
      <div className="plot chord-plot">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            <CloudTitleComponent helpBool={true} />
            <div className="plot-content-img-box">
              {/* 展示绘图 */}
              <div className="plot-content-img-download">
                <div id="highcharts-chord" className="plot-area"></div>
              </div>
            </div>
          </div>

          {/* 右侧内容 */}
          <div className="plot-content-item2">
            {/* 图表头部切换 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            {/* 文件上传 */}
            <ReconstructionUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              columns={columns}
              data={data}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />
            <AdjustmentContainer tab={tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  isDensity={true}
                  diagramFn={this.diagramFn}
                  chartOpen={chartOpen}
                  graphState={chartState}
                />
                <ItemListContainer tips={chartState}>
                  <ChartColorsComponent
                    labelName="图表颜色"
                    customColor={false}
                    selectValue={color_name}
                    colorArrIcon={discreteColorsArr}
                    selectChange={(value) =>
                      this.selectChange(value, 'color_name')
                    }
                    selectStyle={{
                      width: 210,
                      background: '#fff',
                    }}
                    labelNameStyle={{
                      display: 'block',
                      width: 86,
                      marginRight: 10,
                    }}
                    chartColorsBox={{
                      paddingLeft: 0,
                      marginTop: 25,
                    }}
                  />
                </ItemListContainer>
                {/* 主标题设置 */}
                <ThemeSet
                  themeState={themeState}
                  diagramFn={this.diagramFn}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={themeState}>
                  <div className="third-title">文本样式</div>
                  {/* 标题 */}
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={maintitle}
                      onChange={this.themeFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={maintitle_font}
                      onChange={this.themeFontFn}
                      className="family-item2"
                    >
                      {maintitleFont.map((val) => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={maintitle_fontsize}
                      onChange={this.themeFontsizeFn}
                      className="size-item2"
                    >
                      {fontSizeArr.map((val) => (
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
                          style={{ background: maintitle_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {maintitle_colorrgb}
                        </div>
                        <div className="theme-color color-template-icon">
                          <img
                            src={require('../../image/color_template.png')}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move theme-color-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* 标签设置 */}
                <TagSet
                  tagState={tagState}
                  diagramFn={this.diagramFn}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={tagState}>
                  {/* 显示类别设置 */}
                  <div className="third-title">显示类别设置</div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={class_font}
                      onChange={this.classFontFn}
                      className="family-item2"
                    >
                      {maintitleFont.map((val) => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={class_fontsize}
                      onChange={this.classFontsizeFn}
                      className="size-item2"
                    >
                      {fontSizeArr.map((val) => (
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
                          style={{ background: class_fontcolor }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {class_fontcolorrgb}
                        </div>
                        <div className="tag-class-color color-template-icon">
                          <img
                            src={require('../../image/color_template.png')}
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
