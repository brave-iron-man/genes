import React, { Component, memo } from 'react';
import { Collapse, Icon, message, Spin, Input, Upload, Button } from 'antd';
import $ from 'jquery';

import UpdateComponent from '../common/plotCommon/UpdateComponent';
import ChartTitleComponent from '../common/plotCommon/ChartTitleComponent';
import ProjectSelectComponent from '../common/plotCommon/ProjectSelectComponent';
import ColorModalOtherComponent from '../common/plotCommon/ColorModalOtherComponent';
import ReconstructionUploadComponent from '../common/plotCommon/ReconstructionUploadComponent';
import ReconstructionMultipleUploadComponent from '../common/plotCommon/ReconstructionMultipleUploadComponent';
import {
  TooltipComponent,
  CloudTitleComponent,
  CustomColorComponent,
  MultiCheckedIconOtherComponent,
  InputAddComponent,
  SelectInputComponent,
  SingleCheckbox,
  BlankComponent,
  SelectComponent,
  LineStyleComponent,
  ThemeSetComponent,
  ThemeSetRotateComponent,
  discreteColorsCollection,
  CheckboxGroupList,
  ChartColorsComponent,
  NodeSizeInput,
  CustomRadioComponent,
} from '../common/plotCommon/PlotComponent';
import {
  Transparency,
  CheckedGroup,
  RadioWordwrap,
  ShowGroupName,
  InputAddonComponent,
  SelectIconColumnStyle,
  MultiSelectComponent,
  MultiCheckboxComponent,
} from '../common/analysisCommon/FormComponent';
import { AdjustmentContainer } from '../common/plotCommon/AdjustmentContainer';

import {
  discreteColors_first,
  discreateColorIconSpecies,
  gradientColor_second,
  heatMapGradientColors,
  discreateColorSpecies,
} from '../../utils/colorsSet';
import { markersArr } from '../../utils/commonData';
import { cloudPlotMsgSuccess, columnsData, symbolArr } from '../../utils/utils';
import {
  setSessionStorage,
  removeSessionStorage,
  getSessionStorage,
} from '@util/commonMethod';
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson,
} from '../../request/request';
import cloudApi from '../../fetch/newCloudPlot';
import ringHeatmap from '@/libs/custom/ringHeatmap';
import { history } from '../../App';
import '../../style/manhattanPlot.less';

const { Panel } = Collapse;

let timerInput = null;
const widthRe = /^((0|[1-9]+[0-9]*)(\.[0-9]*)?)?$/;

const downloadArr = [
  {
    type: 'png',
    txt: '下载 PNG 图片',
  },
  {
    type: 'pdf',
    txt: '下载 PDF 文件',
  },
  {
    type: 'svg',
    txt: '下载 SVG 文件',
  },
];

const collapseArr = [
  {
    type: 'chartSet',
    colorKey: 'heatmap_border',
    id: '#chartSet-heatmap-border-color',
  },
  {
    type: 'chartSet',
    colorKey: 'tree_color',
    id: '#chartSet-tree-color',
  },
  {
    type: 'themeSet',
    colorKey: 'main_title_color',
    id: '#themeSet-title-color',
  },
  {
    type: 'labelSet',
    colorKey: 'row_text_color',
    id: '#labelSet-row-text-color',
  },
  {
    type: 'labelSet',
    colorKey: 'column_text_color',
    id: '#labelSet-column-text-color',
  },
  {
    type: 'legendSet',
    colorKey: 'legend_title_color',
    id: '#legendSet-title-color',
  },
  {
    type: 'legendSet',
    colorKey: 'legend_text_color',
    id: '#legendSet-text-color',
  },
];

// 失焦默认值
const blurDefault = {
  width: 100,
  height: 100,
};

// 表格数据字段
const tableDataKeys = {
  0: {
    data: 'data',
    columns: 'columns',
    path: 'data_file',
  },
};

// 标准化
const scaleList = ['none', 'row', 'col', 'log10'];

// 聚类方法
const clusteringMethodList = [
  'complete',
  'single',
  'average',
  'ward.D2',
  'ward.D',
];

const colorNameList = ['lower', 'middle', 'high'];

const chartFields = ['chartSet', 'themeSet', 'labelSet', 'legendSet'];

const getChartParams = (keys = [], states = {}) => {
  const obj = {};
  keys.forEach((key) => {
    obj[key] = states[key];
  });
  return obj;
};

const assignChartParams = (keys = [], states = {}) => {
  let obj = getChartParams(keys, states);
  return {
    ...Object.assign({}, ...Object.values(obj)),
  };
};

export default class InterCirHeatmap extends Component {
  state = {
    tab: 0,
    project_id: '',
    submitState: 0,
    columns: [],
    data: [],
    data_file: '',
    plot_data: {},

    // 分析参数
    scale: 'log10',
    rowClusterMethod: 'average',
    colClusterMethod: 'average',

    // 绘图参数
    chartSet: {
      width: 100,
      height: 100,
      color_name: 'Gwr',
      category_color: [],
      heatmap_border: '#fff',
      heatmap_radius: 100,
      heatmap_gap: 45,
      heatmap_direction: true,
      tree_enabled: true,
      tree_color: '#555',
    },
    themeSet: {
      main_title: '',
      main_title_font: 'Arial',
      main_title_size: 14,
      main_title_color: '#000000',
    },
    labelSet: {
      row_text_enabled: true,
      row_text_font: 'Arial',
      row_text_size: 12,
      row_text_color: '#000000',

      column_text_enabled: true,
      column_text_font: 'Arial',
      column_text_size: 12,
      column_text_color: '#000000',
    },
    legendSet: {
      legend_enabled: true,
      legend_title: '',
      legend_title_font: 'Arial',
      legend_title_size: 14,
      legend_title_color: '#000000',
      legend_text_size: 12,
      legend_text_font: 'Arial',
      legend_text_color: '#000000',
    },
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (getSessionStorage('InterCirHeatmap')) {
      // 从本地获取数据
      this.setState(
        {
          ...getSessionStorage('InterCirHeatmap', true),
        },
        () => {
          this.resizeChange();
        }
      );
    } else {
      // 获取已有项目数据
      let project_id = (state && state.project_id) || this.state.project_id;
      this.getResultFn(project_id);
    }
    window.addEventListener('resize', this.resizeChange);
  }

  componentWillUnmount() {
    removeSessionStorage('InterCirHeatmap');
    window.removeEventListener('resize', this.resizeChange);
  }

  // 提交分析
  submitFn = () => {
    let {
      submitState,

      data_file,
      scale,
      rowClusterMethod,
      colClusterMethod,
    } = this.state;
    if (!data_file) {
      let msg = !data_file ? '请上传数据文件！' : '请上传分组文件！';
      message.warning(msg);
      return;
    } else if (submitState === 2) return;
    this.setState({
      submitState: 2,
    });
    handleFetchPostJson(cloudApi.InterCirHeatmap, {
      data_file,
      plot_param: {
        scale,
        rowClusterMethod,
        colClusterMethod,
        ...assignChartParams(chartFields, this.state),
      },
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            submitState: 1,
          });
          cloudPlotMsgSuccess(data.project_id);
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        this.setState({
          submitState: 0,
        });
        message.error('提交失败！');
      });
  };

  // 更新
  updateFn = () => {
    const { project_id, scale, rowClusterMethod, colClusterMethod } =
      this.state;
    if (!project_id) return;

    handleFetchPut(cloudApi.InterCirHeatmap, {
      project_id,
      plot_param: {
        scale,
        rowClusterMethod,
        colClusterMethod,
        ...assignChartParams(chartFields, this.state),
      },
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          setSessionStorage('InterCirHeatmap', this.state);
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error('更新失败！');
      });
  };

  // 结果预览
  getResultFn = (id = '') => {
    let pathname = id && `/${id}`;
    handleFetchGet(`${cloudApi.InterCirHeatmap}${pathname}`)
      .then(({ data }) => {
        if (data.code === 2000) {
          let tab = id ? 1 : 0;
          let submitState = id ? 1 : 0;
          const dataTable = columnsData(data.data_file);

          this.setState(
            {
              ...this.initialState(data.param_data),
              ...this.initialCategoryColor(data.param_data),

              tab,
              submitState,

              project_id: id,
              plot_data: data.plot_data,

              data: dataTable.data,
              columns: dataTable.columns,
              data_file: data.data_file.data_path,
            },
            () => {
              this.resizeChange();
              history.replace(location.pathname);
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

  // 初始化状态
  initialState = (data) => {
    if (!data) return;
    let states = getChartParams(chartFields, this.state);
    let {
      scale,
      rowClusterMethod,
      colClusterMethod,

      ...other
    } = data;

    for (let key in other) {
      let value = other[key];
      for (let name in states) {
        if (states[name].hasOwnProperty(key)) {
          states[name][key] = value;
        }
      }
    }

    return {
      scale,
      rowClusterMethod,
      colClusterMethod,
      ...states,
    };
  };

  // 图表颜色
  initialCategoryColor = (data) => {
    if (data) return;
    const { chartSet } = this.state;
    chartSet.category_color = [];
    const colors = heatMapGradientColors[chartSet.color_name];
    colors.forEach((item, index) => {
      chartSet.category_color.push({
        selected: !index,
        name: colorNameList[index],
        color: colors[index % colors.length],
      });
    });
    return {
      chartSet,
    };
  };

  draw = (isSaveArg) => {
    let { plot_data, chartSet, themeSet, labelSet, legendSet } = this.state;
    let colors = [];
    chartSet.category_color.forEach((item) => {
      colors.push(item.color);
    });

    ringHeatmap({
      selector: '#ring-heatmap-container',
      data: plot_data,
      heatmap_color: colors.reverse(),
      ...chartSet,
      ...themeSet,
      ...labelSet,
      ...legendSet,
    });

    if (isSaveArg) {
      this.updateFn();
    }
  };

  resizeChange = (event) => {
    let isSaveArg = event ? false : !!this.state.project_id;
    if (event) {
      clearTimeout(timerInput);
      timerInput = setTimeout(() => {
        this.draw(isSaveArg);
        clearTimeout(timerInput);
      }, 500);
    } else {
      this.draw(isSaveArg);
    }
  };

  // 项目id回调
  projectCallBack = (value, type) => {
    let state = {};
    if (type === 'change') {
      state = value ? { project_id: value } : { project_id: '' };
    } else {
      state = value ? { project_id: '' } : {};
    }

    this.setState(state, () => {
      if (!this.state.project_id) {
        setSessionStorage('InterCirHeatmap', this.state);
      }
      if (!(type === 'delete' && !value)) {
        this.getResultFn(this.state.project_id);
      }
    });
  };

  // 下载
  downloadButton = (type, filename = 'InterCirHeatmap') => {
    const { plot_data } = this.state;
    if (!plot_data.matrix || !plot_data.matrix.length) return;
    let svg = document.querySelector('#ring-heatmap-container svg');
    let xml = new XMLSerializer().serializeToString(svg);

    handleFetchPostJson('transformer/svg', {
      source: xml,
      prefix: filename,
      type: type,
      size: [svg.clientWidth, svg.clientHeight],
    })
      .then((res) => {
        if (res.data.errMsg === 'ok') {
          window.location.href = res.data.file_url;
        } else {
          message.error('下载失败！');
        }
      })
      .catch(() => {
        message.error('下载失败！');
      });
  };

  // 右侧图表数据、图表调整
  tabChange = (tab) => {
    this.setState({
      tab,
    });
  };

  // 上传文件回调
  callBackFile = (complex, type, index) => {
    if (type === complex) {
      this.getResultFn();
    } else {
      this.setState({
        submitState: 0,
        [tableDataKeys[index].data]: complex.data,
        [tableDataKeys[index].columns]: complex.columns,
        [tableDataKeys[index].path]: complex.file_save_path,
      });
    }
  };

  // 图表数据事件
  dataChange = (value, key) => {
    this.setState({
      [key]: value,
      submitState: 0,
    });
  };

  // 图表展开折叠
  collapseChange = (activeKey) => {
    collapseArr.forEach((item) => {
      if (activeKey.includes(item.type)) {
        this.setState({}, () => {
          this.bindColpickMethods(item.id, item.type, item.colorKey);
        });
      }
    });
  };

  // 颜色事件
  bindColpickMethods = (selector, name, key) => {
    const state = this.state;
    $(selector).colpick({
      layout: 'rgbhex',
      livePreview: true,
      color: state[name][key],
      onSubmit: (hsb, hex, rgb, el) => {
        this.state[name][key] = '#' + hex;
        this.setState({ ...this.state }, () => {
          this.resizeChange();
        });
        $(el).colpickHide();
      },
    });
  };

  // 图表调整事件
  commonChange = (value, key, name) => {
    let state = this.state;
    state[name][key] = value;
    this.setState(state, this.resizeChange);
  };

  // 图表设置事件-需要判断
  chartSetChange = (value, key, name) => {
    let state = this.state;
    if (key === 'color_name') {
      let colors = heatMapGradientColors[value];
      state.chartSet.category_color.forEach((item, index) => {
        item.color = colors[index % colors.length];
      });
    } else if (key === 'width' || key === 'height') {
      if (!widthRe.test(value)) return;
    }
    state[name][key] = value;
    this.setState(state, this.resizeChange);
  };

  // 输入框失焦
  blurChange = (value, key, name) => {
    if (value) return;
    let state = this.state;
    state[name][key] = blurDefault[key];
    this.setState(state, () => {
      this.resizeChange();
    });
  };

  // 图表颜色弹框事件
  modalChange = () => {
    this.setState({
      modalVisible: true,
    });
  };

  // 图表颜色回调事件
  colorsCallback = (type, category_color, color_name) => {
    let { chartSet } = this.state;
    chartSet.color_name = color_name;
    chartSet.category_color = category_color;
    this.setState(
      {
        chartSet,
        modalVisible: false,
      },
      () => {
        if (type === 'ok') {
          this.resizeChange();
        }
      }
    );
  };

  render() {
    let {
      tab,
      data,
      columns,
      data_file,
      submitState,
      project_id,

      modalVisible,

      scale,
      rowClusterMethod,
      colClusterMethod,

      chartSet,
      themeSet,
      labelSet,
      legendSet,
    } = this.state;
    return (
      <div className="plot">
        <ColorModalOtherComponent
          {...{
            color_name: chartSet.color_name,
            modalVisible: modalVisible,
            category_color: chartSet.category_color,
            colorIconArr: gradientColor_second,
            colorValueObj: heatMapGradientColors,
            selectColorCallback: this.colorsCallback,
          }}
        />
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              resultBool={true}
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />
            <ProjectSelectComponent
              {...{
                project_id,
                projectCallBack: this.projectCallBack,
              }}
            />

            {/* 表格数据 */}
            <div
              className="pc-item1-img"
              style={{
                display: 'grid',
                justifyItems: chartSet.width >= 100 ? 'inherit' : 'center',
                alignItems: chartSet.height >= 100 ? 'inherit' : 'center',
                minHeight: 400,
                height: 'calc(100% - 110px)',
              }}
            >
              <div
                id="ring-heatmap-container"
                style={{
                  overflow: 'hidden',
                  width: `${chartSet.width || 0}%`,
                  height: `${chartSet.height || 0}%`,
                }}
              ></div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 表头 */}
            <ChartTitleComponent tabFn={this.tabChange} tab={tab} />
            {/* 文件上传 */}

            <ReconstructionMultipleUploadComponent
              tab={tab}
              submitState={submitState}
              uploadFileTile={['数据文件']}
              args={this.props.args}
              submitImg={this.submitFn}
              callBackFile={this.callBackFile}
              data={data}
              columns={columns}
              plot_file_path={data_file}
            >
              <div
                style={{
                  marginBottom: 16,
                  fontSize: 14,
                  fontWeight: 'bold',
                  color: '#292423',
                }}
              >
                分析参数
              </div>
              <SelectComponent
                labelName="标准化"
                disabled={!!project_id}
                value={scale}
                selectArr={scaleList}
                selectChange={(value) => this.dataChange(value, 'scale')}
                selectStyle={{
                  width: 210,
                }}
                selectBox={{
                  paddingLeft: 5,
                  marginBottom: 25,
                }}
                labelNameStyle={{
                  marginRight: 46,
                }}
              />
              <SelectComponent
                labelName="行聚类方法"
                value={rowClusterMethod}
                selectArr={clusteringMethodList}
                disabled={!!project_id}
                selectChange={(value) =>
                  this.dataChange(value, 'rowClusterMethod')
                }
                selectStyle={{
                  width: 210,
                }}
                selectBox={{
                  paddingLeft: 5,
                  marginBottom: 25,
                }}
                labelNameStyle={{
                  marginRight: 19,
                }}
              />
              <SelectComponent
                labelName="列聚类方法"
                value={colClusterMethod}
                selectArr={clusteringMethodList}
                disabled={!!project_id}
                selectChange={(value) =>
                  this.dataChange(value, 'colClusterMethod')
                }
                selectStyle={{
                  width: 210,
                }}
                selectBox={{
                  paddingLeft: 5,
                  marginBottom: 25,
                }}
                labelNameStyle={{
                  marginRight: 19,
                }}
              />
            </ReconstructionMultipleUploadComponent>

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
                  forceRender={true}
                  className="header-new-location-set"
                  header={
                    <TooltipComponent
                      content="图表设置"
                      status={!!project_id}
                    />
                  }
                  disabled={!project_id}
                >
                  <InputAddComponent
                    addonAfter="%"
                    labelName="图表宽度"
                    inputValue={chartSet.width}
                    inputStyle={{ width: 235 }}
                    labelNameStyle={{ marginRight: 41 }}
                    inputAddonStyle={{
                      marginBottom: 30,
                    }}
                    onBlur={(e) =>
                      this.blurChange(e.target.value, 'width', 'chartSet')
                    }
                    onChange={(e) =>
                      this.chartSetChange(e.target.value, 'width', 'chartSet')
                    }
                  />
                  <InputAddComponent
                    addonAfter="%"
                    labelName="图表高度"
                    inputValue={chartSet.height}
                    inputStyle={{ width: 235 }}
                    labelNameStyle={{ marginRight: 41 }}
                    inputAddonStyle={{
                      marginTop: 30,
                      marginBottom: 30,
                    }}
                    onBlur={(e) =>
                      this.blurChange(e.target.value, 'height', 'chartSet')
                    }
                    onChange={(e) =>
                      this.chartSetChange(e.target.value, 'height', 'chartSet')
                    }
                  />
                  <ChartColorsComponent
                    labelName="图表颜色"
                    customColor={true}
                    selectValue={chartSet.color_name}
                    colorArrIcon={gradientColor_second}
                    selectChange={(value) =>
                      this.chartSetChange(value, 'color_name', 'chartSet')
                    }
                    customColorChange={this.modalChange}
                    selectStyle={{
                      width: 210,
                      background: '#fff',
                    }}
                    labelNameStyle={{
                      display: 'block',
                      width: 86,
                      marginRight: 21,
                    }}
                    chartColorsBox={{
                      paddingLeft: 25,
                      marginBottom: 24,
                      marginLeft: -5,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={chartSet.heatmap_border}
                    labelName="边框颜色"
                    colorClass="chartSet-heatmap-border-color"
                    customColorStyle={{
                      marginTop: 25,
                      paddingLeft: 0,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: 'block',
                      width: 86,
                      marginRight: 21,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      background: '#fff',
                    }}
                  />
                  <NodeSizeInput
                    iconType="symbol"
                    labelName="圆环半径"
                    inputDisabled={true}
                    startMin={1}
                    sliderMin={1}
                    sliderMax={100}
                    endMax={100}
                    iconLeft="icon-small_diameter"
                    iconRight="icon-large_diameter"
                    sliderValue={Number(chartSet.heatmap_radius)}
                    sliderChange={(value) =>
                      this.chartSetChange(value, 'heatmap_radius', 'chartSet')
                    }
                    inputValue={chartSet.heatmap_radius.toString()}
                    labelNameStyle={{
                      marginRight: 21,
                    }}
                    nodeSizeStyle={{
                      marginTop: 25,
                      marginLeft: -5,
                    }}
                    radioStyle={{
                      display: 'none',
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                    }}
                  />
                  <NodeSizeInput
                    iconType="symbol"
                    labelName="圆环缺口"
                    inputDisabled={true}
                    sliderMax={360}
                    endMax={360}
                    iconLeft="icon-small_diameter"
                    iconRight="icon-big_gap"
                    sliderValue={Number(chartSet.heatmap_gap)}
                    sliderChange={(value) =>
                      this.chartSetChange(value, 'heatmap_gap', 'chartSet')
                    }
                    inputValue={chartSet.heatmap_gap.toString()}
                    labelNameStyle={{
                      marginRight: 21,
                    }}
                    nodeSizeStyle={{
                      marginTop: 25,
                      marginBottom: 25,
                      marginLeft: -5,
                    }}
                    radioStyle={{
                      display: 'none',
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                    }}
                  />
                  <RadioWordwrap
                    labelName="圆环方向"
                    value={chartSet.heatmap_direction}
                    radioArr={[
                      { name: '正向', value: true },
                      { name: '反向', value: false },
                    ]}
                    labelNameStyle={{ marginRight: 51 }}
                    radioChange={(value) =>
                      this.commonChange(value, 'heatmap_direction', 'chartSet')
                    }
                  />
                  <SingleCheckbox
                    labelName="聚类树"
                    checkedName="显示"
                    checked={chartSet.tree_enabled}
                    checkedChange={(e) =>
                      this.commonChange(
                        e.target.checked,
                        'tree_enabled',
                        'chartSet'
                      )
                    }
                    singleBoxStyle={{
                      marginTop: 24,
                      marginLeft: -5,
                    }}
                    labelNameStyle={{ marginRight: 21 }}
                  />
                  <CustomColorComponent
                    colorBg={chartSet.tree_color}
                    labelName="聚类树颜色"
                    colorClass="chartSet-tree-color"
                    customColorStyle={{
                      display: chartSet.tree_enabled ? 'flex' : 'none',
                      marginTop: 25,
                      paddingLeft: 0,
                    }}
                    labelNameStyle={{
                      display: 'block',
                      width: 86,
                      marginRight: 21,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      background: '#fff',
                    }}
                  />
                </Panel>
                <Panel
                  key="themeSet"
                  forceRender={true}
                  className="header-new-location-set"
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={!!project_id}
                    />
                  }
                  disabled={!project_id}
                >
                  <ThemeSetComponent
                    inputValue={themeSet.main_title}
                    colorBg={themeSet.main_title_color}
                    sizeValue={themeSet.main_title_size}
                    familyValue={themeSet.main_title_font}
                    colorClass="themeSet-title-color"
                    inputChange={(e) =>
                      this.commonChange(
                        e.target.value,
                        'main_title',
                        'themeSet'
                      )
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === 'size' ? 'main_title_size' : 'main_title_font';
                      this.commonChange(value, font, 'themeSet');
                    }}
                    themeBox={{ paddingLeft: 10 }}
                    titleStyle={{
                      paddingLeft: 10,
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10,
                    }}
                    fontStyle={{
                      paddingLeft: 10,
                    }}
                    labelNameOtherStyle={{
                      display: 'block',
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      width: 135,
                    }}
                    inputStyle={{
                      width: 210,
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10,
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: '#fff',
                    }}
                  />
                </Panel>
                <Panel
                  key="labelSet"
                  forceRender={true}
                  className="header-new-location-set"
                  header={
                    <TooltipComponent
                      content="标签设置"
                      status={!!project_id}
                    />
                  }
                  disabled={!project_id}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    labelNumber="行标签"
                    checkedValue={labelSet.row_text_enabled}
                    colorBg={labelSet.row_text_color}
                    sizeValue={labelSet.row_text_size}
                    familyValue={labelSet.row_text_font}
                    colorClass="labelSet-row-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === 'size'
                          ? 'row_text_size'
                          : type === 'family'
                          ? 'row_text_font'
                          : 'row_text_rotate';
                      this.commonChange(value, font, 'labelSet');
                    }}
                    checkedChange={(e) =>
                      this.commonChange(
                        e.target.checked,
                        'row_text_enabled',
                        'labelSet'
                      )
                    }
                    colorHide={!labelSet.row_text_enabled}
                    fontStyle={{
                      display: labelSet.row_text_enabled ? 'flex' : 'none',
                      paddingLeft: 10,
                    }}
                    labelNameStyle={{
                      display: 'none',
                    }}
                    labelNumberStyle={{
                      display: 'flex',
                    }}
                    labelNumberTxtStyle={{
                      marginRight: 64,
                    }}
                    labelNameOtherStyle={{
                      display: 'block',
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      width: 135,
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: '#fff',
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10,
                    }}
                    themeBox={{
                      marginTop: 20,
                      paddingLeft: 10,
                    }}
                    rotateBox={{
                      paddingLeft: 10,
                    }}
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    labelNumber="列标签"
                    checkedValue={labelSet.column_text_enabled}
                    colorBg={labelSet.column_text_color}
                    sizeValue={labelSet.column_text_size}
                    familyValue={labelSet.column_text_font}
                    colorClass="labelSet-column-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === 'size'
                          ? 'column_text_size'
                          : type === 'family'
                          ? 'column_text_font'
                          : 'column_text_rotate';
                      this.commonChange(value, font, 'labelSet');
                    }}
                    checkedChange={(e) =>
                      this.commonChange(
                        e.target.checked,
                        'column_text_enabled',
                        'labelSet'
                      )
                    }
                    colorHide={!labelSet.column_text_enabled}
                    fontStyle={{
                      display: labelSet.column_text_enabled ? 'flex' : 'none',
                      paddingLeft: 10,
                    }}
                    labelNameStyle={{
                      display: 'none',
                    }}
                    labelNumberStyle={{
                      display: 'flex',
                      marginTop: 0,
                    }}
                    labelNumberTxtStyle={{
                      marginRight: 64,
                    }}
                    labelNameOtherStyle={{
                      display: 'block',
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      width: 135,
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: '#fff',
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10,
                    }}
                    themeBox={{
                      marginTop: 20,
                      paddingLeft: 10,
                    }}
                    rotateBox={{
                      paddingLeft: 10,
                    }}
                  />
                </Panel>

                <Panel
                  key="legendSet"
                  forceRender={true}
                  className="header-new-location-set"
                  header={
                    <TooltipComponent
                      content="图例设置"
                      status={!!project_id}
                    />
                  }
                  disabled={!project_id}
                >
                  <SingleCheckbox
                    labelName="图例"
                    checkedName="显示"
                    checked={legendSet.legend_enabled}
                    checkedChange={(e) =>
                      this.commonChange(
                        e.target.checked,
                        'legend_enabled',
                        'legendSet'
                      )
                    }
                    singleBoxStyle={{
                      marginBottom: 24,
                    }}
                    labelNameStyle={{ marginRight: 21 }}
                  />
                  <ThemeSetComponent
                    inputValue={legendSet.legend_title}
                    colorBg={legendSet.legend_title_color}
                    sizeValue={legendSet.legend_title_size}
                    familyValue={legendSet.legend_title_font}
                    colorClass="legendSet-title-color"
                    inputChange={(e) =>
                      this.commonChange(
                        e.target.value,
                        'legend_title',
                        'legendSet'
                      )
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === 'size'
                          ? 'legend_title_size'
                          : 'legend_title_font';
                      this.commonChange(value, font, 'legendSet');
                    }}
                    themeBox={{
                      display: legendSet.legend_enabled ? 'block' : 'none',
                      paddingLeft: 10,
                    }}
                    titleStyle={{
                      paddingLeft: 10,
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10,
                    }}
                    fontStyle={{
                      paddingLeft: 10,
                    }}
                    labelNameOtherStyle={{
                      display: 'block',
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      width: 135,
                    }}
                    inputStyle={{
                      width: 210,
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10,
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: '#fff',
                    }}
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={legendSet.legend_text_color}
                    sizeValue={legendSet.legend_text_size}
                    familyValue={legendSet.legend_text_font}
                    colorClass="legendSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === 'size'
                          ? 'legend_text_size'
                          : 'legend_text_font';
                      this.commonChange(value, font, 'legendSet');
                    }}
                    fontStyle={{
                      paddingLeft: 10,
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                    }}
                    labelNameOtherStyle={{
                      display: 'block',
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      width: 135,
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: '#fff',
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10,
                    }}
                    themeBox={{
                      display: legendSet.legend_enabled ? 'block' : 'none',
                      marginTop: 20,
                      paddingLeft: 10,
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
