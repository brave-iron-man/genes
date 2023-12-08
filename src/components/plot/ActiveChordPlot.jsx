import React, { Component } from 'react';
import { Collapse, Icon, message, Input } from 'antd';
import * as am4core from '@amcharts/amcharts4/core';
import * as am4charts from '@amcharts/amcharts4/charts';
import am4themes_kelly from '@amcharts/amcharts4/themes/kelly';
import am4themes_frozen from '@amcharts/amcharts4/themes/frozen';
import am4themes_amcharts from '@amcharts/amcharts4/themes/amcharts';
import am4themes_material from '@amcharts/amcharts4/themes/material';
import am4themes_spiritedaway from '@amcharts/amcharts4/themes/spiritedaway';
import am4themes_moonrisekingdom from '@amcharts/amcharts4/themes/moonrisekingdom';
import ReconstructionUploadComponent from '../common/plotCommon/ReconstructionUploadComponent';
import $ from 'jquery';
import ChartTitleComponent from '../common/plotCommon/ChartTitleComponent';
import { storageFn, downloadImg, columnsData } from '../../utils/utils';
import {
  NodeSizeInput,
  TooltipComponent,
  ChartTypeComponent,
  CloudTitleComponent,
  ChartColorsComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent,
} from '../common/plotCommon/PlotComponent';
import { RadioWordwrap } from '../common/analysisCommon/FormComponent';
import { AdjustmentContainer } from '../common/plotCommon/AdjustmentContainer';
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson,
} from '../../request/request';
import cloudApi from '../../fetch/newCloudPlot';
import { history } from '../../App';
import { name } from 'pubsub-js';

const { Panel } = Collapse;

let timerInput = null;
let re = /^(0|[1-9][0-9]?|100)$/;
const widthRe = /^((0|[1-9]+[0-9]*)(\.[0-9]*)?)?$/;

const downloadArr = [
  {
    type: 'png',
    txt: '下载 PNG 图片',
  },
  {
    type: 'pdf',
    txt: '下载 PDF 图片',
  },
  {
    type: 'svg',
    txt: '下载 SVG 图片',
  },
];

const speedArr = [
  {
    name: '慢',
    value: 30000,
  },
  {
    name: '中',
    value: 10000,
  },
  {
    name: '快',
    value: 3000,
  },
];

const linkArr = [
  {
    name: '彩色',
    value: 'fromNode',
  },
  {
    name: '渐变',
    value: 'gradient',
  },
  {
    name: '灰色',
    value: 'solid',
  },
];

const colorsName = {
  kelly: am4themes_kelly,
  frozen: am4themes_frozen,
  amcharts: am4themes_amcharts,
  material: am4themes_material,
  spirit: am4themes_spiritedaway,
  moon: am4themes_moonrisekingdom,
};
const colorArr = [
  {
    name: '方案一',
    value: 'amcharts',
    icon: 'icon-amcharts',
  },
  {
    name: '方案二',
    value: 'spirit',
    icon: 'icon-spirit',
  },
  {
    name: '方案三',
    value: 'moon',
    icon: 'icon-moon',
  },
  {
    name: '方案四',
    value: 'material',
    icon: 'icon-material',
  },
  {
    name: '方案五',
    value: 'frozen',
    icon: 'icon-frozen',
  },
];

const defaultValue = {
  width: 100,
  height: 100,
};

const WidthHeightComponent = (props) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        marginBottom: 15,
        marginLeft: 26,
      }}
    >
      <span
        style={{
          marginRight: 76,
          fontWeight: 500,
          color: 'rgba(0, 0, 0, 0.6)',
        }}
      >
        {props.label}
      </span>
      <Input
        style={{ width: 220 }}
        value={props.value}
        onChange={(e) => props.inputChartChange(e.target.value, props.field)}
        onBlur={(e) => props.inputChartBlur(e.target.value, props.field)}
      />
    </div>
  );
};

export default class ToggleableChordDiagram extends Component {
  state = {
    tab: 0,
    project_id: '',
    submitState: 0,
    plot_file_path: '',

    columns: [],
    plot_data: [],
    dataSource: [],

    width: 100,
    height: 100,
    chartColor: 'material',
    outerRadius: 250,
    innerRadius: 90,
    linkOpacity: 80,
    chartType: [
      {
        checked: true,
        title: '可折叠和弦图',
        icon: 'icon-g_move',
        iconActive: 'icon-move1',
      },
      {
        checked: false,
        title: '粒子动效和弦图',
        icon: 'icon-g_point_hexian',
        iconActive: 'icon-point_hexian',
      },
    ],
    speedValue: 30000,
    linkColor: 'fromNode',

    l_text_size: '12',
    l_text_font: 'Arial',
    l_text_color: '#000000',
    l_text_opacity: 60,
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn('preview');
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id,
      });
    } else if (sessionStorage.getItem('chordDiagram')) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem('chordDiagram')),
        },
        () => {
          this.draw();
        }
      );
    } else {
      this.sampleFn('default');
    }
  }

  componentWillUnmount() {
    clearTimeout(timerInput);
    sessionStorage.removeItem('chordDiagram');
  }

  // 示例接口
  sampleFn = (type) => {
    handleFetchGet(cloudApi.ActiveChordPlot)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === 'default') {
            const tableObj = columnsData(data.data);
            obj = {
              ...data.json,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_data: data.json.plot_data,
              plot_file_path: data.data.data_path,
            };
          }
          obj.submitState = 0;
          this.setState(obj, () => {
            if (type === 'default') {
              this.draw();
            }
          });
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error('获取数据失败！');
      });
  };

  // 结果预览
  resultPreview = (id) => {
    handleFetchGet(`${cloudApi.ActiveChordPlot}/${id}`)
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          this.setState(
            {
              tab: 1,
              submitState: 1,
              ...data.plot_data,
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data_file.path,
            },
            () => {
              this.draw();
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error('获取失败！');
      });
  };

  // 右侧图表数据、图表调整
  tabFn = (index) => {
    this.setState({
      tab: index,
    });
  };

  // 选择类
  selectChange = (value, name, type) => {
    let obj = {};
    let { chartType } = this.state;
    if (name === 'chartType') {
      chartType.forEach((item, index) => {
        chartType[index].checked = false;
      });
      chartType[value].checked = true;
      obj.chartType = chartType;
    } else {
      obj[name] = value;
    }

    this.setState(obj, () => {
      this.updateFn();
    });
  };

  // 花瓣形状、大小、间隙
  sliderChange = (value, name, type) => {
    let obj = {};
    if (type === 'input') {
      if (!(!value.length || re.test(value))) return;
    }
    obj[name] = value;
    this.setState(
      {
        ...obj,
      },
      () => {
        clearTimeout(timerInput);
        timerInput = setTimeout(() => {
          this.updateFn();
        }, 1000);
      }
    );
  };

  // 图表展开折叠
  collapseChange = (key) => {
    if (key.includes('labelSet')) {
      this.setState({}, () => {
        this.bindColpickMethods('#label-set-color', 'labelSet', 'l_text_color');
      });
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    $(type).colpick({
      layout: 'rgbhex',
      livePreview: true,
      color: obj[name],
      onSubmit: (hsb, hex, rgb, el) => {
        this.setState(
          {
            [name]: '#' + hex,
          },
          () => {
            this.updateFn();
          }
        );
        $(el).colpickHide();
      },
    });
  };

  inputChartChange = (value, key) => {
    this.setState(
      {
        [key]: value,
      },
      () => {
        clearTimeout(timerInput);
        timerInput = setTimeout(() => {
          this.updateFn();
        }, 1000);
      }
    );
  };

  inputChartBlur = (value, key) => {
    if (value) return;
    this.setState(
      {
        [name]: defaultValue[key],
      },
      () => {
        this.updateFn();
      }
    );
  };

  draw = () => {
    const {
      plot_data,
      chartColor,
      chartType,
      outerRadius,
      innerRadius,
      linkOpacity,
      speedValue,
      linkColor,
      l_text_color,
      l_text_font,
      l_text_size,
      l_text_opacity,
    } = this.state;
    am4core.unuseAllThemes();
    am4core.useTheme(colorsName[chartColor]);
    let chart = am4core.create('active-chord-plot', am4charts.ChordDiagram);
    chart.colors.saturation = 0.45;
    chart.colors.step = 3;
    chart.radius = outerRadius;
    if (innerRadius === 100) {
      chart.innerRadius = -0.1;
    } else {
      chart.innerRadius = -(200 - innerRadius * 2);
    }

    chart.data = plot_data;

    chart.dataFields.fromName = 'from';
    chart.dataFields.toName = 'to';
    chart.dataFields.value = 'value';

    chart.nodePadding = 0.5;
    chart.minNodeSize = 0.01;
    chart.startAngle = 80;
    chart.endAngle = chart.startAngle + 360;
    chart.sortBy = 'value';
    chart.fontSize = 10;

    let nodeTemplate = chart.nodes.template;
    // nodeTemplate.readerTitle = "Click to show/hide or drag to rearrange";
    nodeTemplate.showSystemTooltip = true;
    nodeTemplate.propertyFields.fill = 'color';
    nodeTemplate.tooltipText = '{name}: {total}';

    // when rolled over the node, make all the links rolled-over
    nodeTemplate.events.on('over', function (event) {
      let node = event.target;
      node.outgoingDataItems.each(function (dataItem) {
        if (dataItem.toNode) {
          dataItem.link.isHover = true;
          dataItem.toNode.label.isHover = true;
        }
      });
      node.incomingDataItems.each(function (dataItem) {
        if (dataItem.fromNode) {
          dataItem.link.isHover = true;
          dataItem.fromNode.label.isHover = true;
        }
      });

      node.label.isHover = true;
    });

    // when rolled out from the node, make all the links rolled-out
    nodeTemplate.events.on('out', function (event) {
      let node = event.target;
      node.outgoingDataItems.each(function (dataItem) {
        if (dataItem.toNode) {
          dataItem.link.isHover = false;
          dataItem.toNode.label.isHover = false;
        }
      });
      node.incomingDataItems.each(function (dataItem) {
        if (dataItem.fromNode) {
          dataItem.link.isHover = false;
          dataItem.fromNode.label.isHover = false;
        }
      });

      node.label.isHover = false;
    });

    let label = nodeTemplate.label;
    label.relativeRotation = 90;
    label.fontSize = l_text_size;
    label.fontFamily = l_text_font;
    label.fill = am4core.color(l_text_color);
    label.disabled = false;

    label.fillOpacity = 1 - l_text_opacity / 100;
    let labelHS = label.states.create('hover');
    labelHS.properties.fillOpacity = 1;

    // nodeTemplate.clickable = false;
    // nodeTemplate.draggable = false;

    nodeTemplate.cursorOverStyle = am4core.MouseCursorStyle.pointer;

    // link template
    let linkTemplate = chart.links.template;
    linkTemplate.strokeOpacity = 0;
    linkTemplate.fillOpacity = 1 - linkOpacity / 100;
    linkTemplate.colorMode = linkColor;
    // linkTemplate.middleLine.strokeWidth = 3;
    // linkTemplate.middleLine.strokeOpacity = 0.4;
    linkTemplate.tooltipText = '{fromName} & {toName}:{value.value}';

    let hoverState = linkTemplate.states.create('hover');
    hoverState.properties.fillOpacity = 0.7;
    hoverState.properties.strokeOpacity = 0.7;

    if (chartType[1].checked) {
      let bullet = linkTemplate.bullets.push(new am4charts.CircleBullet());
      bullet.fillOpacity = 1;
      bullet.circle.radius = 5;
      bullet.locationX = 0.5;

      // create animations
      chart.events.on('ready', function () {
        for (var i = 0; i < chart.links.length; i++) {
          let link = chart.links.getIndex(i);
          let bullet = link.bullets.getIndex(0);

          animateBullet(bullet);
        }
      });

      function animateBullet(bullet) {
        let duration = speedValue * Math.random() + 2000;
        let animation = bullet.animate(
          [{ property: 'locationX', from: 0, to: 1 }],
          duration
        );
        animation.events.on('animationended', function (event) {
          animateBullet(event.target.object);
        });
      }
    }
    $('[aria-labelledby$=title]').hide();
  };

  // 下载
  downloadButton = (type) => {
    const { plot_data } = this.state;
    if (!plot_data.length) {
      message.warning('暂无数据！');
      return;
    }
    let svg = document.querySelector('#active-chord-plot svg');
    downloadImg(
      svg,
      '动感和弦图',
      type,
      svg.clientWidth,
      svg.clientHeight,
      handleFetchPostJson,
      message
    );
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      columns,
      plot_data,
      project_id,
      dataSource,
      submitState,
      plot_file_path,
      width,
      height,
      ...other
    } = this.state;
    return other;
  };

  // 提交分析
  submitImg = () => {
    const { plot_file_path } = this.state;

    if (!plot_file_path) {
      message.warning('请上传数据文件！');
      return;
    }
    this.setState({
      submitState: 2,
    });
    handleFetchPostJson(cloudApi.ActiveChordPlot, {
      data_file: plot_file_path,
      plot_param: this.saveArg(),
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          this.setState(
            {
              tab: 1,
              ...data.plot_data,
              project_id: data.project_id,
            },
            () => {
              this.draw();
            }
          );
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            submitState: data.code === 2000 ? 1 : 0,
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem(
                'chordDiagram',
                JSON.stringify(this.state)
              );
            }
          }
        );
      })
      .catch((err) => {
        message.error('提交失败！');
        this.setState({
          submitState: 0,
        });
      });
  };

  // 更新
  updateFn = () => {
    const { project_id, plot_data } = this.state;
    if (!project_id) return;
    handleFetchPut(cloudApi.ActiveChordPlot, {
      project_id: project_id,
      plot_param: this.saveArg(),
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          if (!plot_data.length) return;
          this.draw();
          history.replace(location.pathname);
          sessionStorage.setItem('chordDiagram', JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error('更新失败！');
      });
  };

  callBackFile = (obj, type) => {
    if (type == obj) {
      this.sampleFn('default');
    } else {
      this.setState({
        submitState: 0,
        dataSource: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path,
      });
    }
  };

  render() {
    const {
      tab,
      submitState,
      plot_file_path,

      columns,
      dataSource,

      width,
      height,
      chartColor,
      chartType,
      outerRadius,
      innerRadius,
      linkOpacity,
      speedValue,
      linkColor,

      l_text_font,
      l_text_size,
      l_text_color,
      l_text_opacity,
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent helpBool={true} />
            {/* 表格数据 */}
            <div className="plot-content-img-box">
              <DownloadMenuComponent
                downloadStyle={{
                  position: 'absolute',
                  top: 20,
                  right: 9,
                  zIndex: 1,
                }}
                downloadArr={downloadArr}
                downloadButton={this.downloadButton}
              />
              <div
                id="pc-img-box-diagram"
                className="pc-img-box-diagram"
                style={{
                  position: 'absolute',
                  top: 40,
                  width: '100%',
                  height: 'calc(100% - 60px)',
                  overflow: 'auto',
                }}
              >
                <div
                  id="active-chord-plot"
                  style={{
                    position: 'relative',
                    width: `${width}%`,
                    height: `${height}%`,
                    left: `${width >= 100 ? 0 : 50}%`,
                    top: `${height >= 100 ? 0 : 50}%`,
                    transform: `translate(-${width >= 100 ? 0 : 50}%,
                  -${height >= 100 ? 0 : 50}%)`,
                  }}
                ></div>
              </div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            {/* 文件上传 */}

            <ReconstructionUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              columns={columns}
              data={dataSource}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />

            {/* 图表调整 */}
            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={(key) => this.collapseChange(key)}
              >
                <Panel
                  key="chartSet"
                  header={
                    <TooltipComponent content="全局设置" status={submitState} />
                  }
                  disabled={storageFn('token') && submitState ? false : true}
                >
                  <WidthHeightComponent
                    label="宽度"
                    value={width}
                    field="width"
                    inputChartBlur={this.inputChartBlur}
                    inputChartChange={this.inputChartChange}
                  />
                  <WidthHeightComponent
                    label="高度"
                    value={height}
                    field="height"
                    inputChartBlur={this.inputChartBlur}
                    inputChartChange={this.inputChartChange}
                  />
                  <ChartColorsComponent
                    labelName="图表颜色"
                    selectValue={chartColor}
                    colorArrIcon={colorArr}
                    selectChange={(value) =>
                      this.selectChange(value, 'chartColor', 'chartSet')
                    }
                    selectStyle={{
                      width: 230,
                    }}
                    labelNameStyle={{
                      display: 'block',
                      width: 86,
                      marginRight: 20,
                    }}
                    chartColorsBox={{
                      paddingLeft: 25,
                      marginBottom: 25,
                    }}
                  />

                  <ChartTypeComponent
                    iconArr={chartType}
                    selectChart={(index) =>
                      this.selectChange(index, 'chartType')
                    }
                    chartTypeBox={{
                      alignItems: 'center',
                      paddingLeft: 25,
                    }}
                    labelNameStyle={{
                      diplay: 'block',
                      width: 86,
                      marginRight: 20,
                    }}
                    iconWrapStyle={{
                      marginBottom: 0,
                    }}
                  />

                  <NodeSizeInput
                    startMin="100"
                    endMax="500"
                    sliderMin={100}
                    sliderMax={500}
                    labelName="外环半径"
                    sliderValue={Number(outerRadius)}
                    sliderChange={(value) =>
                      this.sliderChange(value, 'outerRadius', 'slider')
                    }
                    inputValue={outerRadius}
                    inputChange={(e) =>
                      this.sliderChange(e.target.value, 'outerRadius', 'input')
                    }
                    nodeSizeStyle={{
                      marginTop: 25,
                      alignItems: 'baseline',
                    }}
                    labelNameStyle={{
                      marginRight: 11,
                    }}
                    radioStyle={{
                      display: 'none',
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                    }}
                    inputStyle={{
                      marginTop: 5,
                    }}
                    iconStyle={{
                      display: 'none',
                    }}
                  />
                  <NodeSizeInput
                    labelName="内环半径"
                    sliderValue={Number(innerRadius)}
                    sliderChange={(value) =>
                      this.sliderChange(value, 'innerRadius', 'slider')
                    }
                    inputValue={innerRadius}
                    inputChange={(e) =>
                      this.sliderChange(e.target.value, 'innerRadius', 'input')
                    }
                    nodeSizeStyle={{
                      marginTop: 25,
                      alignItems: 'baseline',
                    }}
                    labelNameStyle={{
                      marginRight: 11,
                    }}
                    radioStyle={{
                      display: 'none',
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                    }}
                    inputStyle={{
                      marginTop: 5,
                    }}
                    iconStyle={{
                      display: 'none',
                    }}
                  />
                  <RadioWordwrap
                    labelName="连接颜色"
                    value={linkColor}
                    radioArr={linkArr}
                    radioChange={(value) =>
                      this.selectChange(value, 'linkColor')
                    }
                    radioStyle={{
                      marginTop: 25,
                    }}
                    labelNameStyle={{
                      display: 'block',
                      width: 86,
                      marginRight: 20,
                      marginLeft: 25,
                    }}
                  />
                  <NodeSizeInput
                    labelName="连线透明度"
                    sliderValue={Number(linkOpacity)}
                    sliderChange={(value) =>
                      this.sliderChange(value, 'linkOpacity', 'slider')
                    }
                    inputValue={linkOpacity}
                    inputChange={(e) =>
                      this.sliderChange(e.target.value, 'linkOpacity', 'input')
                    }
                    nodeSizeStyle={{
                      marginTop: 25,
                      alignItems: 'baseline',
                    }}
                    labelNameStyle={{
                      marginRight: 11,
                    }}
                    radioStyle={{
                      display: 'none',
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                    }}
                    inputStyle={{
                      marginTop: 5,
                    }}
                    iconStyle={{
                      display: 'none',
                    }}
                  />
                  <RadioWordwrap
                    labelName="粒子速度"
                    value={speedValue}
                    radioArr={speedArr}
                    radioChange={(value) =>
                      this.selectChange(value, 'speedValue')
                    }
                    radioStyle={{
                      marginTop: 25,
                    }}
                    labelNameStyle={{
                      display: 'block',
                      width: 86,
                      marginRight: 20,
                      marginLeft: 25,
                    }}
                  />
                </Panel>
                <Panel
                  key="labelSet"
                  header={
                    <TooltipComponent content="标签设置" status={submitState} />
                  }
                  disabled={storageFn('token') && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={l_text_color}
                    sizeValue={l_text_size}
                    familyValue={l_text_font}
                    colorClass="label-set-color"
                    selectChange={(value, type) => {
                      let font =
                        type === 'size' ? 'l_text_size' : 'l_text_font';
                      this.selectChange(value, font, 'labelSet');
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                    }}
                    labelNameOtherStyle={{
                      display: 'block',
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      width: 155,
                    }}
                    colorTemplateStyle={{
                      width: 230,
                    }}
                  />
                  <NodeSizeInput
                    labelName="透明度"
                    sliderValue={Number(l_text_opacity)}
                    sliderChange={(value) =>
                      this.sliderChange(value, 'l_text_opacity', 'slider')
                    }
                    inputValue={l_text_opacity}
                    inputChange={(e) =>
                      this.sliderChange(
                        e.target.value,
                        'l_text_opacity',
                        'input'
                      )
                    }
                    nodeSizeStyle={{
                      marginTop: 25,
                      alignItems: 'baseline',
                    }}
                    labelNameStyle={{
                      marginRight: 11,
                    }}
                    radioStyle={{
                      display: 'none',
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                    }}
                    inputStyle={{
                      marginTop: 5,
                    }}
                    iconStyle={{
                      display: 'none',
                    }}
                  />
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
