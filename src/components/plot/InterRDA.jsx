import React, { Component, memo } from 'react';
import { Collapse, Icon, message, Spin, Input, Upload, Button } from 'antd';
import $ from 'jquery';

import UpdateComponent from '../common/plotCommon/UpdateComponent';
import ChartTitleComponent from '../common/plotCommon/ChartTitleComponent';
import ProjectSelectComponent from '../common/plotCommon/ProjectSelectComponent';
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
  getLocalStorage,
  removeLocalStorage,
  setLocalStorage,
} from '@util/commonMethod';
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson,
} from '../../request/request';
import cloudApi from '../../fetch/newCloudPlot';
import rdaChart from '@/libs/custom/rdaChart';
import { history } from '../../App';
import '../../style/manhattanPlot.less';

const { Panel } = Collapse;

let timerInput = null;
const groupCountRe = /^(\d*)$/;

const chartColorsArr = [...discreteColors_first, ...discreateColorIconSpecies];
const chartColors = {
  ...discreteColorsCollection,
  ...discreateColorSpecies,
};

const downloadArr = [
  {
    type: 'png',
    txt: '下载 PNG 图片',
  },
  {
    type: 'pdf',
    txt: '下载 PDF 文件',
  },
];

const plotTypes = [
  {
    title: '散点图',
    value: 'scatter',
    disabled: false,
    icon: 'icon-g_scatter_plot',
    iconActive: 'icon-scatter_plot1',
  },
  {
    title: '按组连线',
    value: 'hull',
    disabled: false,
    icon: 'icon-g_group_connection',
    iconActive: 'icon-group_connection',
  },
  {
    title: '置信椭圆',
    value: 'ellipse',
    disabled: false,
    icon: 'icon-g_confidence_ellipse',
    iconActive: 'icon-confidence_ellipse',
  },
];

const rotateArr = [0, 30, 45, 60, 90];

const collapseArr = [
  {
    type: 'paramSet',
    colorKey: 'species_text_color',
    id: '#paramSet-species-color',
  },
  {
    type: 'paramSet',
    colorKey: 'factor_text_color',
    id: '#paramSet-factor-color',
  },
  {
    type: 'themeSet',
    colorKey: 'main_title_color',
    id: '#themeSet-title-color',
  },
  {
    type: 'xAxisSet',
    colorKey: 'x_title_color',
    id: '#xAxisSet-title-color',
  },
  {
    type: 'xAxisSet',
    colorKey: 'x_text_color',
    id: '#xAxisSet-text-color',
  },
  {
    type: 'yAxisSet',
    colorKey: 'y_title_color',
    id: '#yAxisSet-title-color',
  },
  {
    type: 'yAxisSet',
    colorKey: 'y_text_color',
    id: '#yAxisSet-text-color',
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

const confidenceEllipse = [0.95, 0.9, 0.8, 0.7];
const standSpecies = [
  'none',
  'total',
  'max',
  'frequency',
  'normalize',
  'range',
  'rank',
  'standardize',
  'pa',
  'chi.square',
  'hellinger',
  'log',
];
const scaleScores = ['none', 'sites', 'species', 'symmetric'];
const sortSpecies = ['goodness', 'abundance'];

const dotSizeList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const lineShapeArr = [
  {
    value: 'straigh_line',
    img: require('@img/straigh_line.png'),
  },
  {
    value: 'short_straight_line',
    img: require('@img/short_straight_line.png'),
  },
  {
    value: 'point',
    img: require('@img/point.png'),
  },
  {
    value: 'dash_dot',
    img: require('@img/dash_dot.png'),
  },
  {
    value: 'long_dash',
    img: require('@img/long_dash.png'),
  },
];

const debounceKeys = [
  'groupNameCount',
  'species_count',
  'main_title',
  'x_title',
  'y_title',
  'legend_title',
];

const blurDefault = {
  groupNameCount: 0,
  species_count: 0,
};

const uploadMapping = {
  0: {
    data: 'data',
    columns: 'columns',
    path: 'data_file',
  },
  1: {
    data: 'factorData',
    columns: 'factorColumns',
    path: 'factor_file',
  },
  2: {
    data: 'groupData',
    columns: 'groupColumns',
    path: 'group_file',
  },
};
export default class InterRDA extends Component {
  state = {
    tab: 0,
    project_id: '',
    submitState: 0,
    data: [],
    factorData: [],
    groupData: [],
    columns: [],
    factorColumns: [],
    groupColumns: [],
    data_file: '',
    factor_file: '',
    group_file: '',
    plot_data: {
      type: {
        scatter: true,
        hull: false,
        ellipse: false,
      },
    },

    confidence_ellipse: 0.95,
    stand_species: 'none',
    scale_scores: 'none',
    sort_species: 'goodness',

    chartSet: {
      plot_type: 'scatter',
      color_name: 'NPG',
      dot_size: 5,
      opacity: 0.4,
      chartStyleList: [
        {
          label: '添加网格线',
          checked: false,
          disabled: false,
        },
        {
          label: '添加中心点连线',
          checked: true,
          disabled: false,
        },
      ],
      groupIndeterminate: false,
      groupCheckedAll: true,
      groupcheckedList: [
        {
          label: 'A',
          checked: true,
        },
        {
          label: 'B',
          checked: true,
        },
      ],
      groupNameList: ['A', 'B'],
      groupNameValue: 'A',
      groupNameCount: 0,
      groupCountSet: { A: 0, B: 0 },
      groupSymbolLeft: 'A',
      groupSymbolRight: 'circle',
      groupSymbolSet: { A: 'circle', B: 'circle' },
      line_type: 'straigh_line',
    },
    paramSet: {
      species_count: 0,
      species_text_font: 'Arial',
      species_text_size: 12,
      species_text_color: '#f00',
      factor_text_font: 'Arial',
      factor_text_size: 12,
      factor_text_color: '#6969f1',
      factors: [
        {
          label: 'E4E6',
          checked: true,
          x: 10,
          y: 10,
        },
        {
          label: 'EC',
          checked: true,
          x: 20,
          y: 15,
        },
        {
          label: 'pH',
          checked: true,
          x: 40,
          y: 25,
        },
        {
          label: 'OM',
          checked: true,
          x: -20,
          y: -10,
        },
        {
          label: 'TN',
          checked: true,
          x: -40,
          y: -30,
        },
      ],
      factorCheckedAll: true,
      factorIndeterminate: false,
    },
    themeSet: {
      main_title: '',
      main_title_font: 'sans',
      main_title_size: 14,
      main_title_color: '#000000',
    },
    xAxisSet: {
      x_title: '',
      x_title_font: 'sans',
      x_title_size: 14,
      x_title_color: '#000000',
      x_text_font: 'sans',
      x_text_size: 12,
      x_text_color: '#000000',
      x_text_rotate: 0,
    },
    yAxisSet: {
      y_title: '',
      y_title_font: 'sans',
      y_title_size: 14,
      y_title_color: '#000000',
      y_text_font: 'sans',
      y_text_size: 12,
      y_text_color: '#000000',
    },
    legendSet: {
      legend_title: '',
      legend_title_font: 'sans',
      legend_title_size: 14,
      legend_title_color: '#000000',
      legend_text_size: 12,
      legend_text_font: 'sans',
      legend_text_color: '#000000',
    },
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.resultPreview(state.project_id);
    } else if (getLocalStorage('InterRDA')) {
      this.setState(
        {
          ...getLocalStorage('InterRDA', true),
        },
        () => {
          this.draw();
        }
      );
    } else {
      this.sampleFn();
    }
    window.addEventListener('resize', this.resize);
  }

  componentWillUnmount() {
    clearTimeout(timerInput);
    removeLocalStorage('InterRDA');
    window.removeEventListener('resize', this.draw);
  }

  // 示例接口
  sampleFn = () => {
    handleFetchGet(cloudApi.InterRDA)
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataTable = columnsData(data.data_file);
          const factorTable = columnsData(data.factor_file);
          const groupTable = columnsData(data.group_file);
          this.setState(
            {
              ...this.groupFactor(data.plot_data.plots.RDA),

              submitState: 0,
              plot_data: data.plot_data.plots.RDA,
              data: dataTable.data,
              factorData: factorTable.data,
              groupData: groupTable.data,
              columns: dataTable.columns,
              factorColumns: factorTable.columns,
              groupColumns: groupTable.columns,
              data_file: data.data_file.data_path,
              factor_file: data.factor_file.data_path,
              group_file: data.group_file.data_path,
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
        message.error('获取数据失败！');
      });
  };

  // 提交分析
  submitImg = () => {
    let {
      submitState,

      data_file,
      factor_file,
      group_file,
      confidence_ellipse,
      stand_species,
      scale_scores,
      sort_species,

      chartSet,
      paramSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
    } = this.state;
    if (!data_file || !factor_file || !group_file) {
      let msg = !data_file
        ? '请上传数据文件！'
        : !factor_file
        ? '请上传因子文件！'
        : '请上传分组文件！';
      message.warning(msg);
      return;
    } else if (submitState === 2) return;
    this.setState({
      submitState: 2,
    });
    handleFetchPostJson(cloudApi.InterRDA, {
      data_file,
      factor_file,
      group_file,
      plot_param: {
        confidence_ellipse,
        stand_species,
        scale_scores,
        sort_species,

        ...chartSet,
        ...paramSet,
        ...themeSet,
        ...xAxisSet,
        ...yAxisSet,
        ...legendSet,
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
    const {
      project_id,
      chartSet,
      paramSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
    } = this.state;
    if (!project_id) return;

    handleFetchPut(cloudApi.InterRDA, {
      project_id,
      plot_param: {
        ...chartSet,
        ...paramSet,
        ...themeSet,
        ...xAxisSet,
        ...yAxisSet,
        ...legendSet,
      },
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          setLocalStorage(this.state);
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error('更新失败！');
      });
  };

  // 结果预览
  resultPreview = (id) => {
    let { chartSet, paramSet, themeSet, xAxisSet, yAxisSet, legendSet } =
      this.state;
    let states = {
      chartSet,
      paramSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
    };
    handleFetchGet(`${cloudApi.InterRDA}/${id}`)
      .then(({ data }) => {
        if (data.code === 2000) {
          let {
            confidence_ellipse,
            stand_species,
            scale_scores,
            sort_species,
            ...other
          } = data.param_data;
          for (let key in other) {
            let value = other[key];
            for (let name in states) {
              if (states[name].hasOwnProperty(key)) {
                states[name][key] = value;
              }
            }
          }
          const dataTable = columnsData(data.data_file);
          const factorTable = columnsData(factor.data_file);
          const groupTable = columnsData(group.data_file);

          this.setState(
            {
              ...states,

              tab: 1,
              plot_data: {},
              submitState: 1,
              project_id: id,

              confidence_ellipse,
              stand_species,
              scale_scores,
              sort_species,

              data: dataTable.data,
              factorData: factorTable.data,
              groupData: groupTable.data,
              columns: dataTable.columns,
              factorColumns: factorTable.columns,
              groupColumns: groupTable.columns,
              data_file: data.input.data_path,
              factor_file: factor.input.data_path,
              group_file: group.input.data_path,
            },
            () => {
              this.draw('save');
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

  // 物种与因子数据初始化
  groupFactor = (data) => {
    let { chartSet, paramSet } = this.state;

    chartSet.groupIndeterminate = false;
    chartSet.groupCheckedAll = true;
    chartSet.groupcheckedList = [];
    chartSet.groupNameList = [];
    chartSet.groupNameCount = 0;
    chartSet.groupCountSet = {};
    chartSet.groupSymbolSet = {};
    chartSet.groupSymbolRight = 'circle';
    chartSet.groupSymbolLeft = data.groups[0].group;
    chartSet.groupNameValue = data.groups[0].group;
    data.groups.forEach((item) => {
      chartSet.groupcheckedList.push({
        label: item.group,
        checked: true,
      });
      chartSet.groupNameList.push(item.group);
      chartSet.groupCountSet[item.group] = 0;
      chartSet.groupSymbolSet[item.group] = 'circle';
    });

    paramSet.factors = [];
    data.factors.forEach((item) => {
      paramSet.factors.push({
        ...item,
        checked: true,
      });
    });

    return {
      chartSet,
      paramSet,
    };
  };

  draw = (type) => {
    let {
      plot_data,
      chartSet,
      paramSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
    } = this.state;
    let colors = chartColors[chartSet.color_name];
    let grid_enabled = chartSet.chartStyleList[0].checked;
    let radial_line_enabled = chartSet.chartStyleList[1].checked;
    rdaChart({
      container: '.pc-item1-img',
      data: plot_data,
      colors,
      grid_enabled,
      radial_line_enabled,
      ...chartSet,
      ...paramSet,
      ...themeSet,
      ...xAxisSet,
      ...yAxisSet,
      ...legendSet,
    });

    if (type === 'save') {
      // this.updateFn();
    }
  };

  resize = (type) => {
    clearTimeout(timerInput);
    timerInput = setTimeout(() => {
      this.draw(type);
      clearTimeout(timerInput);
    }, 500);
  };

  // 项目id回调
  projectCallBack = (value, type) => {
    if (type == 'change') {
      if (value == '') {
        this.sampleFn();
        this.setState({
          project_id: '',
        });
      } else {
        this.resultPreview(value);
      }
    } else if (value) {
      this.setState({
        project_id: '',
      });
    }
  };

  // 下载
  downloadButton = (type, filename = 'InterRDA') => {
    // const { plot_data } = this.state;
    // if (!plot_data.length) return;
    let svg = document.querySelector('#pca-svg-container');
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
  tabFn = (index) => {
    this.setState({
      tab: index,
    });
  };

  // 上传文件回调
  callBackFile = (complex, type, index) => {
    if (type === complex) {
      this.sampleFn();
    } else {
      this.setState({
        submitState: 0,
        [uploadMapping[index].data]: complex.data,
        [uploadMapping[index].columns]: complex.columns,
        [uploadMapping[index].path]: complex.file_save_path,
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

  bindColpickMethods = (selector, name, key) => {
    const state = this.state;
    $(selector).colpick({
      layout: 'rgbhex',
      livePreview: true,
      color: state[name][key],
      onSubmit: (hsb, hex, rgb, el) => {
        state[name][key] = '#' + hex;
        this.setState({ ...state }, () => {
          this.draw('save');
        });
        $(el).colpickHide();
      },
    });
  };

  // 图表调整事件
  selectChange = (value, key, name, index) => {
    let state = this.state;
    if (key === 'plot_type') {
      if (state.plot_data.type && !state.plot_data.type[value]) return;
      state[name][key] = value;
    } else if (key === 'groupCheckedAll') {
      state[name][key] = value;
      state.chartSet.groupIndeterminate = false;
      state.chartSet.groupcheckedList.forEach((item) => {
        item.checked = value;
      });
    } else if (key === 'groupcheckedList') {
      state[name][key][index].checked = value;
      let currentIndex = state.chartSet.groupcheckedList.findIndex(
        (item) => item.checked
      );
      state.chartSet.groupCheckedAll = currentIndex === 0 ? true : false;
      state.chartSet.groupIndeterminate =
        currentIndex === -1 ? false : currentIndex ? true : false;
    } else if (key === 'chartStyleList') {
      state[name][key][index].checked = value;
    } else if (key === 'groupSymbolLeft') {
      state[name][key] = value;
      state.chartSet.groupSymbolRight = state.chartSet.groupSymbolSet[value];
    } else if (key === 'groupSymbolRight') {
      state[name][key] = value;
      state.chartSet.groupSymbolSet[state.chartSet.groupSymbolLeft] = value;
    } else if (key === 'groupNameValue') {
      state[name][key] = value;
      state.chartSet.groupNameCount = state.chartSet.groupCountSet[value];
    } else if (key === 'groupNameCount') {
      if (!groupCountRe.test(value)) return;
      state[name][key] = value;
      state.chartSet.groupCountSet[state.chartSet.groupNameValue] = value
        ? Number(value)
        : 0;
    } else if (key === 'species_count') {
      if (!groupCountRe.test(value)) return;
      state[name][key] = value;
    } else if (key === 'factorCheckedAll') {
      state[name][key] = value;
      state.paramSet.factorIndeterminate = false;
      state.paramSet.factors.forEach((item) => {
        item.checked = value;
      });
    } else if (key === 'factors') {
      state[name][key][index].checked = value;
      let currentIndex = state.paramSet.factors.findIndex(
        (item) => item.checked
      );
      state.paramSet.factorCheckedAll = currentIndex === 0 ? true : false;
      state.paramSet.factorIndeterminate =
        currentIndex === -1 ? false : currentIndex ? true : false;
    } else {
      state[name][key] = value;
    }
    this.setState(state, () => {
      if (debounceKeys.indexOf(key) !== -1) {
        this.resize('save');
      } else {
        this.draw('save');
      }
    });
  };

  // 输入框失焦
  blurChange = (value, key, name) => {
    if (value) return;
    let state = this.state;
    state[name][key] = blurDefault[key];
    this.setState(state);
  };

  render() {
    let {
      tab,
      data,
      factorData,
      groupData,
      columns,
      factorColumns,
      groupColumns,
      data_file,
      factor_file,
      group_file,
      submitState,
      project_id,
      plot_data,

      confidence_ellipse,
      stand_species,
      scale_scores,
      sort_species,

      chartSet,
      paramSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
    } = this.state;

    return (
      <div className="plot">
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
                overflow: 'inherit',
                minHeight: 400,
                height: 'calc(100% - 111px)',
              }}
            ></div>
          </div>
          <div className="plot-content-item2">
            {/* 表头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            {/* 文件上传 */}

            <ReconstructionMultipleUploadComponent
              tab={tab}
              submitState={submitState}
              uploadFileTile={['数据文件', '因子文件', '分组文件']}
              args={this.props.args}
              submitImg={this.submitImg}
              callBackFile={this.callBackFile}
              data={data}
              data2={factorData}
              data3={groupData}
              columns={columns}
              columns2={factorColumns}
              columns3={groupColumns}
              plot_file_path={data_file}
              plot_file_path2={factor_file}
              plot_file_path3={group_file}
            >
              <SelectComponent
                labelName="椭圆置信度"
                value={confidence_ellipse}
                selectArr={confidenceEllipse}
                selectChange={(value) =>
                  this.dataChange(value, 'confidence_ellipse')
                }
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
                labelName="数据标准化"
                value={stand_species}
                selectArr={standSpecies}
                selectChange={(value) =>
                  this.dataChange(value, 'stand_species')
                }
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
                labelName="得分缩放"
                value={scale_scores}
                selectArr={scaleScores}
                selectChange={(value) => this.dataChange(value, 'scale_scores')}
                selectStyle={{
                  width: 210,
                }}
                selectBox={{
                  paddingLeft: 5,
                  marginBottom: 25,
                }}
                labelNameStyle={{
                  marginRight: 60,
                }}
              />
              <SelectComponent
                labelName="排序方法"
                value={sort_species}
                selectArr={sortSpecies}
                selectChange={(value) => this.dataChange(value, 'sort_species')}
                selectStyle={{
                  width: 210,
                }}
                selectBox={{
                  paddingLeft: 5,
                  marginBottom: 25,
                }}
                labelNameStyle={{
                  marginRight: 60,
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
                      status={submitState === 1}
                    />
                  }
                  // disabled={getLocalStorage("token") && submitState !== 1}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <SelectIconColumnStyle
                    labelName="图表颜色"
                    value={chartSet.color_name}
                    colorsArr={chartColorsArr}
                    selectChartChange={(value) =>
                      this.selectChange(value, 'color_name', 'chartSet')
                    }
                    selectBoxStyle={{
                      marginTop: 0,
                      paddingLeft: 5,
                      marginBottom: 24,
                    }}
                    selectStyle={{
                      width: 210,
                      marginLeft: 16,
                    }}
                    labelNameStyle={{
                      marginRight: 30,
                    }}
                  />
                  <MultiCheckedIconOtherComponent
                    labelName="图表类型"
                    iconArr={[
                      {
                        title: '散点图',
                        value: 'scatter',
                        icon: 'icon-g_scatter_plot',
                        iconActive: 'icon-scatter_plot1',
                        disabled: plot_data.type && !plot_data.type.scatter,
                      },
                      {
                        title: '按组连线',
                        value: 'hull',
                        icon: 'icon-g_group_connection',
                        iconActive: 'icon-group_connection',
                        disabled: plot_data.type && !plot_data.type.hull,
                      },
                      {
                        title: '置信椭圆',
                        value: 'ellipse',
                        icon: 'icon-g_confidence_ellipse',
                        iconActive: 'icon-confidence_ellipse',
                        disabled: plot_data.type && !plot_data.type.ellipse,
                      },
                    ]}
                    checkedValue={chartSet.plot_type}
                    labelNameStyle={{
                      display: 'block',
                      width: 86,
                      minWidth: 86,
                      marginRight: 15,
                      marginBottom: 20,
                    }}
                    iconStyle={{
                      fontSize: 34,
                    }}
                    iconContainerStyle={{
                      marginBottom: 25,
                      marginRight: 15,
                      marginTop: 5,
                    }}
                    multiCheckedIconStyle={{
                      paddingLeft: 5,
                      marginTop: 0,
                      marginBottom: 0,
                      alignItems: 'center',
                    }}
                    multiChange={(value, index) =>
                      this.selectChange(value, 'plot_type', 'chartSet')
                    }
                  />
                  <MultiCheckboxComponent
                    labelName="图表样式"
                    checkedArr={chartSet.chartStyleList}
                    checkedContainer={{
                      marginBottom: 10,
                    }}
                    checkedStyle={{
                      marginLeft: 50,
                    }}
                    checkboxStyle={{
                      marginRight: 5,
                      marginBottom: 15,
                    }}
                    checkboxChartChange={(value, index) =>
                      this.selectChange(
                        value,
                        'chartStyleList',
                        'chartSet',
                        index
                      )
                    }
                  />
                  <CheckedGroup
                    labelName="显示分组"
                    checkedAll={chartSet.groupCheckedAll}
                    checkedArr={chartSet.groupcheckedList}
                    indeterminate={chartSet.groupIndeterminate}
                    checkedWrapStyle={{ marginLeft: 50 }}
                    checkedGroupStyle={{ marginBottom: 30 }}
                    checkedAllChange={(e) =>
                      this.selectChange(
                        e.target.checked,
                        'groupCheckedAll',
                        'chartSet'
                      )
                    }
                    checkedChange={(e, label, index) =>
                      this.selectChange(
                        e.target.checked,
                        'groupcheckedList',
                        'chartSet',
                        index
                      )
                    }
                  />
                  <SelectComponent
                    labelName="显示名称"
                    value={chartSet.groupNameValue}
                    selectArr={chartSet.groupNameList}
                    selectBox={{
                      paddingLeft: 0,
                      marginBottom: 10,
                    }}
                    labelNameStyle={{ marginRight: 50 }}
                    selectChange={(value) =>
                      this.selectChange(value, 'groupNameValue', 'chartSet')
                    }
                  />
                  <Input
                    addonBefore="TOP"
                    value={chartSet.groupNameCount}
                    style={{ width: 242, marginLeft: 106, marginBottom: 30 }}
                    onBlur={(e) =>
                      this.blurChange(
                        e.target.value,
                        'groupNameCount',
                        'chartSet'
                      )
                    }
                    onChange={(e) =>
                      this.selectChange(
                        e.target.value,
                        'groupNameCount',
                        'chartSet'
                      )
                    }
                  />
                  {/* <ShowGroupName
                    labelName="显示名称"
                    topArr={chartSet.groupNameList}
                    topValue={chartSet.groupNameValue}
                    bottomValue={chartSet.groupNameCount}
                    selectContainer={{ marginLeft: 50 }}
                    groupNameContainer={{ marginBottom: 30 }}
                    topChange={value => this.selectChange(value, 'groupNameValue', 'chartSet')}
                    bottomChange={e => this.selectChange(e.target.value, 'groupNameCount', 'chartSet')}
                  /> */}
                  <MultiSelectComponent
                    {...{
                      labelName: '点的形状',
                      selectRightArr: symbolArr,
                      selectLeftArr: chartSet.groupNameList,
                      selectLeftValue: chartSet.groupSymbolLeft,
                      selectRightValue: chartSet.groupSymbolRight,
                      selectLeftChange: (value) =>
                        this.selectChange(value, 'groupSymbolLeft', 'chartSet'),
                      selectRightChange: (value) =>
                        this.selectChange(
                          value,
                          'groupSymbolRight',
                          'chartSet'
                        ),
                      selectContainer: {
                        marginBottom: 30,
                      },
                      selectStyle: {
                        marginLeft: 50,
                      },
                      selectLeftStyle: {
                        fontWeight: 'normal',
                        width: 140,
                      },
                      selectRightStyle: {
                        fontWeight: 'normal',
                        width: 68,
                      },
                    }}
                  />
                  <SelectComponent
                    labelName="点的大小"
                    value={chartSet.dot_size}
                    selectArr={dotSizeList}
                    selectBox={{
                      paddingLeft: 0,
                      marginBottom: 30,
                    }}
                    labelNameStyle={{ marginRight: 50 }}
                    selectChange={(value) =>
                      this.selectChange(value, 'dot_size', 'chartSet')
                    }
                  />

                  <LineStyleComponent
                    value={chartSet.line_type}
                    lineShapeArr={lineShapeArr}
                    selectChange={(value) =>
                      this.selectChange(value, 'line_type', 'chartSet')
                    }
                    lineStyleBox={{
                      marginTop: 0,
                      paddingLeft: 0,
                      marginBottom: 30,
                    }}
                    labelNameStyle={{
                      marginRight: 50,
                    }}
                  />

                  <Transparency
                    {...{
                      min: 0,
                      max: 1,
                      step: 0.01,
                      value: chartSet.opacity,
                      labelName: '透明度',
                      iconStyle: {
                        marginLeft: 64,
                      },
                      sliderStyle: {
                        width: 203,
                      },
                      onChange: (value) =>
                        this.selectChange(value, 'opacity', 'chartSet'),
                    }}
                  />
                </Panel>
                <Panel
                  key="paramSet"
                  forceRender={true}
                  className="header-new-location-set"
                  header={
                    <TooltipComponent
                      content="参数设置"
                      status={submitState === 1}
                    />
                  }
                  // disabled={getLocalStorage("token") && submitState !== 1}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <ThemeSetRotateComponent
                    labelName="物种"
                    rotateHide={true}
                    colorBg={paramSet.species_text_color}
                    sizeValue={paramSet.species_text_size}
                    familyValue={paramSet.species_text_font}
                    colorClass="paramSet-species-color"
                    selectChange={(value, type) => {
                      let font =
                        type === 'size'
                          ? 'species_text_size'
                          : 'species_text_font';
                      this.selectChange(value, font, 'paramSet');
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
                      marginTop: 20,
                      paddingLeft: 10,
                    }}
                  />
                  <InputAddComponent
                    labelName="物种数量"
                    inputValue={paramSet.species_count}
                    labelNameStyle={{ marginRight: 30 }}
                    inputAddonStyle={{
                      marginLeft: 15,
                      marginTop: 30,
                      marginBottom: 30,
                    }}
                    onBlur={(e) =>
                      this.blurChange(
                        e.target.value,
                        'species_count',
                        'paramSet'
                      )
                    }
                    onChange={(e) =>
                      this.selectChange(
                        e.target.value,
                        'species_count',
                        'paramSet'
                      )
                    }
                  />
                  <ThemeSetRotateComponent
                    labelName="因子"
                    rotateHide={true}
                    colorBg={paramSet.factor_text_color}
                    sizeValue={paramSet.factor_text_size}
                    familyValue={paramSet.factor_text_font}
                    colorClass="paramSet-factor-color"
                    selectChange={(value, type) => {
                      let font =
                        type === 'size'
                          ? 'factor_text_size'
                          : 'factor_text_font';
                      this.selectChange(value, font, 'paramSet');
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
                      marginTop: 20,
                      paddingLeft: 10,
                    }}
                  />
                  <CheckedGroup
                    labelName="显示因子"
                    checkedArr={paramSet.factors}
                    checkedAll={paramSet.factorCheckedAll}
                    indeterminate={paramSet.factorIndeterminate}
                    checkedWrapStyle={{ marginLeft: 40 }}
                    checkedGroupStyle={{ marginTop: 30, marginLeft: 15 }}
                    checkedAllChange={(e) =>
                      this.selectChange(
                        e.target.checked,
                        'factorCheckedAll',
                        'paramSet'
                      )
                    }
                    checkedChange={(e, label, index) =>
                      this.selectChange(
                        e.target.checked,
                        'factors',
                        'paramSet',
                        index
                      )
                    }
                  />
                </Panel>
                <Panel
                  key="themeSet"
                  forceRender={true}
                  className="header-new-location-set"
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={submitState === 1}
                    />
                  }
                  // disabled={getLocalStorage("token") && submitState !== 1}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <ThemeSetComponent
                    inputValue={themeSet.main_title}
                    colorBg={themeSet.main_title_color}
                    sizeValue={themeSet.main_title_size}
                    familyValue={themeSet.main_title_font}
                    colorClass="themeSet-title-color"
                    inputChange={(e) =>
                      this.selectChange(
                        e.target.value,
                        'main_title',
                        'themeSet'
                      )
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === 'size' ? 'main_title_size' : 'main_title_font';
                      this.selectChange(value, font, 'themeSet');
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
                  key="xAxisSet"
                  forceRender={true}
                  className="header-new-location-set"
                  header={
                    <TooltipComponent
                      content="X轴设置"
                      status={submitState === 1}
                    />
                  }
                  // disabled={getLocalStorage("token") && submitState !== 1}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <ThemeSetComponent
                    inputValue={xAxisSet.x_title}
                    colorBg={xAxisSet.x_title_color}
                    sizeValue={xAxisSet.x_title_size}
                    familyValue={xAxisSet.x_title_font}
                    colorClass="xAxisSet-title-color"
                    inputChange={(e) =>
                      this.selectChange(e.target.value, 'x_title', 'xAxisSet')
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === 'size' ? 'x_title_size' : 'x_title_font';
                      this.selectChange(value, font, 'xAxisSet');
                    }}
                    themeBox={{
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
                    rotateArr={rotateArr}
                    colorBg={xAxisSet.x_text_color}
                    sizeValue={xAxisSet.x_text_size}
                    familyValue={xAxisSet.x_text_font}
                    rotateValue={xAxisSet.x_text_rotate}
                    colorClass="xAxisSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === 'size'
                          ? 'x_text_size'
                          : type === 'family'
                          ? 'x_text_font'
                          : 'x_text_rotate';
                      this.selectChange(value, font, 'xAxisSet');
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
                      marginTop: 20,
                      paddingLeft: 10,
                    }}
                    rotateBox={{
                      paddingLeft: 10,
                    }}
                  />
                </Panel>

                <Panel
                  key="yAxisSet"
                  forceRender={true}
                  className="header-new-location-set"
                  header={
                    <TooltipComponent
                      content="Y轴设置"
                      status={submitState === 1}
                    />
                  }
                  // disabled={getLocalStorage("token") && submitState !== 1}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <ThemeSetComponent
                    inputValue={yAxisSet.y_title}
                    colorBg={yAxisSet.y_title_color}
                    sizeValue={yAxisSet.y_title_size}
                    familyValue={yAxisSet.y_title_font}
                    colorClass="yAxisSet-title-color"
                    inputChange={(e) =>
                      this.selectChange(e.target.value, 'y_title', 'yAxisSet')
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === 'size' ? 'y_title_size' : 'y_title_font';
                      this.selectChange(value, font, 'yAxisSet');
                    }}
                    themeBox={{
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
                    colorBg={yAxisSet.y_text_color}
                    sizeValue={yAxisSet.y_text_size}
                    familyValue={yAxisSet.y_text_font}
                    colorClass="yAxisSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === 'size' ? 'y_text_size' : 'y_text_font';
                      this.selectChange(value, font, 'yAxisSet');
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
                      marginTop: 20,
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
                      status={submitState === 1}
                    />
                  }
                  // disabled={getLocalStorage("token") && submitState !== 1}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <ThemeSetComponent
                    inputValue={legendSet.legend_title}
                    colorBg={legendSet.legend_title_color}
                    sizeValue={legendSet.legend_title_size}
                    familyValue={legendSet.legend_title_font}
                    colorClass="legendSet-title-color"
                    inputChange={(e) =>
                      this.selectChange(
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
                      this.selectChange(value, font, 'legendSet');
                    }}
                    themeBox={{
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
                      this.selectChange(value, font, 'legendSet');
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
