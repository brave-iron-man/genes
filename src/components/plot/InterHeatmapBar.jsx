import React, { Component } from 'react';
import * as d3 from 'd3';
import { message } from 'antd';
import ChartTitleComponent from '../common/plotCommon/ChartTitleComponent';
import { CloudTitleComponent } from '../common/plotCommon/PlotComponent';
import ColorModalComponent from '../common/plotCommon/ColorModalComponent';
import ReconstructionMultipleUploadComponent from '../common/plotCommon/ReconstructionMultipleUploadComponent';
import {
  debounceOther,
  removeColPickMethod,
  stripscript,
  dataReorganization,
  setItem,
  getItem,
  removeItem,
  getCategoryMethod,
  getOldMethod,
  deepcopy,
} from '../../utils/tableMethods';
import {
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer,
} from '../common/plotCommon/AdjustmentContainer';
import {
  TextStyleComponent,
  TagStyleComponent,
  ChartColorSelect,
  ColorColpickComponent,
  getTokenFn,
  downloadArr,
  ChartSliderInputPlot,
  heatMapcoloArr,
  heatMapColor,
  coloArr,
  valueArr,
  ChartRadioComponent,
} from '../common/analysisCommon/FormComponent';
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut,
} from '../../request/request';
import cloudApi from '../../fetch/newCloudPlot';
import '../../style/InteStripBarplot';
import $ from 'jquery';

const dataStochasticMethod = (dataJson) => {
  let dataArr = dataJson.matrix,
    yLabel = [],
    xLabel = [],
    newArr = [],
    dataSource = [],
    importanceData = dataJson.histogramData;

  for (let i = 0; i < dataArr.length; i++) {
    yLabel.push(dataArr[i][0]);
    for (let j = 0; j < dataArr[i].length; j++) {
      if (i == 0) {
        xLabel.push(dataArr[0][j]);
      }
      let obj = { species: '', samples: '', value: '', id: '' };
      obj.species = dataArr[i][0];
      obj.samples = dataArr[0][j];
      if (i !== 0 && j !== 0) {
        obj.value = dataArr[i][j];
      }
      newArr.push(obj);
    }
  }

  for (let i = 0; i < newArr.length; i++) {
    if (newArr[i].value !== '') {
      newArr[i]['id'] = i;
      dataSource.push(newArr[i]);
    }
  }

  yLabel.splice(0, 1);
  xLabel.splice(0, 1);

  return {
    xLabel: xLabel,
    yLabel: yLabel,
    heatMapData: dataSource,
    importanceData: importanceData,
  };
};

class InterHeatmapBar extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      project_id: '',
      tab: 0,
      plot_file_path: '',
      plot_file_path2: '',
      submitState: 0,
      columns: [],
      data: [],
      columns2: [],
      data2: [],
      activeKey: [],
      chartParam: {
        color_name: 'sixth_color',
        group_color: 'second_color',
        height_coe: 2.5,
        width_coe: 2,
        latin_italics: 'italic',
        bar_color: '#75d64f',
        isGroup: true,
      },
      themeParam: {
        main_title: '',
        main_title_font: 'Arial',
        main_title_size: 12,
        main_title_color: '#000000',
        main_title2: '',
        main_title_font2: 'Arial',
        main_title_size2: 12,
        main_title_color2: '#000000',
      },
      xaxisParam: {
        x_title: '',
        x_title_font: 'Arial',
        x_title_size: 12,
        x_text_size: 12,
        x_text_font: 'Arial',
        x_title_color: '#000000',
        x_text_color: '#000000',
      },
      yaxisParam: {
        y_title: '',
        y_title_font: 'Arial',
        y_title_size: 12,
        y_text_size: 12,
        y_text_font: 'Arial',
        y_title_color: '#000000',
        y_text_color: '#000000',
      },
      legendParam: {
        legend_title: '',
        legend_title_font: 'Arial',
        legend_title_color: '#000000',
        legend_title_size: 12,
        legend_text_font: 'Arial',
        legend_text_size: 12,
        legend_text_color: '#000000',

        legend_title2: '',
        legend_title_font2: 'Arial',
        legend_title_color2: '#000000',
        legend_title_size2: 12,
        legend_text_font2: 'Arial',
        legend_text_size2: 12,
        legend_text_color2: '#000000',
      },
      category_color: [],
      modalVisible: false,
      old_obj: {},
      modalVisible_group: false,
      category_color_group: [],
      old_obj2: {},
      width: 0,
      height: 0,
      gridSize_W: 0,
      gridSize_H: 0,
      rect_W: 0,
      margin: {
        top: 80,
        left: 50,
        bottom: 0,
        right: 0,
      },
      plot_data: {
        group: [],
      },
      chartOpen: false,
    };
  }

  componentDidMount() {
    window.addEventListener('resize', this.resizeChange);
    if (getItem('InterHeatmapBar')) {
      const plot = getItem('InterHeatmapBar');
      this.setState(
        {
          ...plot,
        },
        () => {
          this.resizeChange();
        }
      );
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn();
      }
    }
  }

  previewData = (project_id) => {
    let { chartParam, themeParam, xaxisParam, yaxisParam, legendParam } =
      this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam,
    };

    handleFetchGet(`${cloudApi.InterHeatmapBar}/${project_id}`).then((res) => {
      if (res.data.code === 2000) {
        let { plot_data, param_data, input, map } = res.data;
        for (let key in param_data) {
          let value = param_data[key];
          for (let items in param) {
            if (param[items].hasOwnProperty(key)) {
              param[items][key] = value;
            }
          }
        }
        let dataSource,
          dataSource2 = {};
        dataSource = dataReorganization(
          input.show_data.length > 51
            ? input.show_data.slice(0, 51)
            : input.show_data
        );
        if (map.show_data.length !== 0) {
          dataSource2 = dataReorganization(
            map.show_data.length > 51
              ? map.show_data.slice(0, 51)
              : map.show_data
          );
        }
        this.setState(
          {
            ...param,
            submitState: 1,
            project_id: project_id,
            plot_file_path: input.data_path,
            plot_file_path2: map.show_data.length !== 0 ? map.data_path : '',
            data: dataSource.data,
            columns: dataSource.columns,
            data2: dataSource2.data,
            columns2: dataSource2.columns,
            tab: 1,
            chartOpen: true,
            plot_data: plot_data,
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

  resizeChange = (tip) => {
    const resize_node = document.getElementById('plot-content-img-box');
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      const {
        chartParam,
        plot_data,
        old_obj,
        old_obj2,
        category_color,
        category_color_group,
      } = this.state;
      const { width_coe, height_coe } = chartParam;
      if (clientWidth != null && clientHeight != null) {
        let xLines_length = plot_data.matrix[0].length - 1,
          yLines_length = plot_data.matrix.length - 1,
          group = plot_data.group;
        if (tip == undefined) {
          let backup_data = [...heatMapColor[chartParam.color_name]];
          const category_color_arr = getCategoryMethod({}, backup_data, true);
          const old_data = getOldMethod(
            category_color_arr,
            old_obj,
            backup_data,
            chartParam.color_name
          );
          this.setState(
            {
              category_color: category_color_arr,
              resetColor: true,
              old_obj: old_data,
            },
            () => {
              this.setState({
                resetColor: false,
              });
            }
          );
          if (chartParam.isGroup) {
            if (plot_data.group.length !== 0) {
              let group_arr = [],
                new_group = [];
              group.forEach((item) => {
                group_arr.push(item.group);
              });
              new_group = [...new Set(group_arr)];
              let color_arr = valueArr[chartParam.group_color];
              const category_color_arr = getCategoryMethod(
                new_group,
                color_arr,
                false
              );
              const old_data2 = getOldMethod(
                category_color_arr,
                old_obj2,
                color_arr,
                chartParam.group_color
              );
              this.setState(
                {
                  category_color_group: category_color_arr,
                  resetColor_group: true,
                  old_obj2: old_data2,
                },
                () => {
                  this.setState({
                    resetColor_group: false,
                  });
                }
              );
            }
          }
        }

        this.setState(
          {
            width: Number.parseInt(
              clientWidth * (width_coe / 100) * xLines_length
            ),
            height: Number.parseInt(
              clientWidth * (height_coe / 100) * yLines_length
            ),
            gridSize_W: Number.parseInt(clientWidth * (width_coe / 100)),
            gridSize_H: Number.parseInt(clientWidth * (height_coe / 100)),
            rect_W: Number.parseInt(clientWidth * 0.15),
          },
          () => {
            this.createChart();
          }
        );
      }
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
    removeItem('InterHeatmapBar');
  }

  sampleFn = () => {
    handleFetchGet(cloudApi.InterHeatmapBar).then((res) => {
      if (res.data.code === 2000) {
        const { input, map, plot_data } = res.data;
        const dataSource = dataReorganization(
          input.show_data.length > 51
            ? input.show_data.slice(0, 51)
            : input.show_data
        );
        const dataSource2 = dataReorganization(
          map.show_data.length > 51 ? map.show_data.slice(0, 51) : map.show_data
        );
        this.setState(
          {
            plot_file_path: input.data_path,
            columns: dataSource.columns,
            data: dataSource.data,
            plot_file_path2: map.data_path,
            columns2: dataSource2.columns,
            data2: dataSource2.data,
            submitState: 0,
            plot_data: plot_data,
          },
          () => {
            this.resizeChange();
          }
        );
      }
    });
  };

  tabFn = (index) => {
    this.setState({
      tab: index,
    });
  };
  formValueChange = (value, name, param, types) => {
    const { chartParam, themeParam, xaxisParam, yaxisParam, legendParam } =
      this.state;
    let key_arr = [
      'color_name',
      'group_color',
      'width_coe',
      'height_coe',
      'isGroup',
    ];
    if (param == 'chartParam') {
      chartParam[name] = value;
      if (key_arr.indexOf(name) !== -1) {
        this.resizeChange();
      }
      if (name == 'latin_italics') {
        d3.select('.yLabels-container')
          .selectAll('text')
          .attr('font-style', value);
      }
    } else if (param == 'themeParam') {
      themeParam[name] = value;
      this.updateMethod(param);
    } else if (param == 'xaxisParam') {
      xaxisParam[name] = value;
      this.updateMethod(param);
      if (types == 'tag') {
        this.updateMethodTag(param, name);
      }
    } else if (param == 'legendParam') {
      legendParam[name] = value;
      this.updateMethodTag(param);
    } else {
      yaxisParam[name] = value;
      this.updateMethod(param);
      if (types == 'tag') {
        this.updateMethodTag(param, name);
      }
    }
    this.setState(
      {
        chartParam: chartParam,
        themeParam: themeParam,
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam,
        legendParam: legendParam,
      },
      () => {
        this.updateFn();
      }
    );
  };

  updateMethodTag = (type, name) => {
    const { xaxisParam, yaxisParam, legendParam, chartParam, plot_data } =
      this.state;
    if (type == 'xaxisParam') {
      if (name == 'x_text_size' || name == 'x_text_font') {
        this.resizeChange();
      } else {
        d3.select('.xLabels-container')
          .selectAll('text')
          .attr('fill', xaxisParam.x_text_color);
      }
    } else if (type == 'legendParam') {
      d3.selectAll('.legend_text')
        .attr('font-size', legendParam.legend_text_size)
        .attr('font-family', legendParam.legend_text_font)
        .attr('fill', legendParam.legend_text_color);
      if (chartParam.isGroup && plot_data.group.length !== 0) {
        d3.selectAll('.group-text-detail')
          .attr('font-size', legendParam.legend_text_size2)
          .attr('font-family', legendParam.legend_text_font2)
          .attr('fill', legendParam.legend_text_color2);
      }
    } else {
      if (name == 'y_text_size' || name == 'y_text_font') {
        this.resizeChange();
      } else {
        d3.select('.yLabels-container')
          .selectAll('text')
          .attr('fill', yaxisParam.y_text_color);
      }
    }
  };

  updateMethod = (type) => {
    const { themeParam, xaxisParam, yaxisParam } = this.state;
    if (type == 'themeParam') {
      d3.select('.main-title-text')
        .text(themeParam.main_title)
        .attr('font-size', themeParam.main_title_size)
        .attr('font-family', themeParam.main_title_font)
        .attr('fill', themeParam.main_title_color);
      d3.select('.bar-main-title')
        .attr('font-size', themeParam.main_title_size2)
        .attr('font-family', themeParam.main_title_font2)
        .attr('fill', themeParam.main_title_color2)
        .text(themeParam.main_title2);
    } else if (type == 'xaxisParam') {
      d3.select('.xaxis-title')
        .text(xaxisParam.x_title)
        .attr('font-size', xaxisParam.x_title_size)
        .attr('font-family', xaxisParam.x_title_font)
        .attr('fill', xaxisParam.x_title_color);
    } else if (type == 'legendParam') {
    } else {
      d3.select('.yaxis-title')
        .text(yaxisParam.y_title)
        .attr('font-size', yaxisParam.y_title_size)
        .attr('font-family', yaxisParam.y_title_font)
        .attr('fill', yaxisParam.y_title_color);
    }
  };

  colorSelectWrap = () => {
    const { chartParam, themeParam, xaxisParam, yaxisParam, legendParam } =
      this.state;
    this.colorSelect(chartParam, 'bar_color', '.bar-color', 'chartParam');
    this.colorSelect(
      themeParam,
      'main_title_color',
      '.theme-color',
      'themeParam'
    );
    this.colorSelect(
      themeParam,
      'main_title_color2',
      '.theme-color2',
      'themeParam'
    );
    this.colorSelect(xaxisParam, 'x_title_color', '.xaxis-color', 'xaxisParam');
    this.colorSelect(yaxisParam, 'y_title_color', '.yaxis-color', 'yaxisParam');
    this.colorSelect(
      xaxisParam,
      'x_text_color',
      '.xaxis-text-color',
      'xaxisParam',
      'tag'
    );
    this.colorSelect(
      yaxisParam,
      'y_text_color',
      '.yaxis-text-color',
      'yaxisParam',
      'tag'
    );
    this.colorSelect(
      legendParam,
      'legend_text_color',
      '.legend-text-color',
      'legendParam',
      'tag'
    );
    this.colorSelect(
      legendParam,
      'legend_text_color2',
      '.legend-text-color2',
      'legendParam',
      'tag'
    );
  };

  colorSelect = (param, key, val, param_name, type) => {
    $(val).colpick({
      layout: 'rgbhex',
      color: param[key],
      onSubmit: (...args) => {
        param[key] = '#' + args[1];
        if (param_name == 'chartParam') {
          d3.selectAll('.bars-detail-lines').style('fill', '#' + args[1]);
        } else {
          if (type == 'tag') {
            this.updateMethodTag(param_name);
          } else {
            this.updateMethod(param_name);
          }
        }
        this.forceUpdate();
        this.updateFn();
        $(val).colpickHide();
      },
    });
  };

  updateFn = debounceOther(() => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      project_id,
    } = this.state;
    let params = {};
    params.project_id = project_id;
    let plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    params.plot_param = plot_param;
    handleFetchPut(cloudApi.InterHeatmapBar, params).then((res) => {
      if (res.data.code === 2000) {
        this.setState(
          {
            submitState: 1,
            tab: 1,
            project_id: res.data.project_id,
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

  paramsFn = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      plot_file_path,
      plot_file_path2,
    } = this.state;
    let params = {};
    const plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    params.input = plot_file_path;
    params.map = plot_file_path2;
    params.plot_param = plot_param;
    return params;
  };

  submitImg = () => {
    this.setState({
      submitState: 2,
    });
    handleFetchPostJson(cloudApi.InterHeatmapBar, this.paramsFn()).then(
      (res) => {
        if (res.data.code === 2000) {
          const { plot_data, project_id } = res.data;

          this.setState(
            {
              submitState: 1,
              tab: 1,
              chartOpen: true,
              project_id: project_id,
              plot_data: plot_data,
            },
            () => {
              this.saveArg();
              this.resizeChange();
            }
          );
        } else {
          this.setState({
            submitState: 0,
          });
          message.error(res.data.message);
        }
      }
    );
  };

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      chartParam: stateValue.chartParam,
      themeParam: stateValue.themeParam,
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      legendParam: stateValue.legendParam,
      data: stateValue.data,
      columns: stateValue.columns,
      data2: stateValue.data2,
      columns2: stateValue.columns2,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      plot_file_path: stateValue.plot_file_path,
      plot_file_path2: stateValue.plot_file_path2,
      plot_data: stateValue.plot_data,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab,
      old_obj: stateValue.old_obj,
      old_obj2: stateValue.old_obj2,
    };
    setItem('InterHeatmapBar', plotparams);
  };

  createChart = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      width,
      height,
      margin,
      gridSize_H,
      gridSize_W,
      rect_W,
      plot_data,
      category_color,
      category_color_group,
    } = this.state;
    let { yLabel, xLabel, importanceData, heatMapData } =
      dataStochasticMethod(plot_data);
    let yLines = yLabel,
      xLines = xLabel,
      rectScaleMax = d3.max(importanceData, (d) => {
        return d.value;
      }),
      color_list = [],
      group_height = 15;
    category_color.forEach((item) => {
      color_list.push(item.color);
    });

    d3.select('#d3-InterHeatmapBar').select('svg').remove();
    const svg = d3
      .select('#d3-InterHeatmapBar')
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    svg
      .append('g')
      .attr('class', 'yLabels-container')
      .selectAll('.yLabels')
      .data(yLines)
      .enter()
      .append('text')
      .attr('class', (d) => {
        return `y-${stripscript(d)}`;
      })
      .text((d) => {
        return d;
      })
      .attr('transform', (d, i) => {
        return `translate(-6,${i * gridSize_H + gridSize_H / 2 + 5})`;
      })
      .attr('text-anchor', 'end')
      .attr('fill', yaxisParam.y_text_color)
      .attr('font-style', chartParam.latin_italics)
      .attr('font-family', yaxisParam.y_text_font)
      .attr('font-size', yaxisParam.y_text_size);

    svg
      .append('g')
      .attr('class', 'xLabels-container')
      .selectAll('.xLabels')
      .data(xLines)
      .enter()
      .append('text')
      .attr('class', (d) => {
        return `x-${stripscript(d)} x-tick-text-${stripscript(d)}`;
      })
      .text((d) => {
        return d;
      })
      .attr('transform', (d, i) => {
        return `translate(${i * gridSize_W + gridSize_W / 2 - 5},${
          yLines.length * gridSize_H + 5
        })rotate(90)`;
      })
      .attr('text-anchor', 'start')
      .attr('fill', xaxisParam.x_text_color)
      .attr('font-family', xaxisParam.x_text_font)
      .attr('font-size', xaxisParam.x_text_size);

    const bar_container = svg.append('g').attr('class', 'bar-container');

    let rect_first = {
        x: 10,
        y: -3,
      },
      rect_second = {
        x: 10 + rect_W,
        y: -3,
      },
      rect_third = {
        x: 10 + rect_W,
        y: yLines.length * gridSize_H + 3,
      },
      rect_fourth = {
        x: 10,
        y: yLines.length * gridSize_H + 3,
      };
    bar_container
      .append('path')
      .attr(
        'd',
        `M${rect_first.x},${rect_first.y}L${rect_second.x},${rect_second.y}L${rect_third.x},${rect_third.y}L${rect_fourth.x},${rect_fourth.y}L${rect_first.x},${rect_first.y}`
      )
      .style('stroke', '#333333')
      .style('fill', 'none')
      .style('stroke-width', '1px');

    bar_container
      .append('g')
      .attr('transform', `translate(${rect_W / 2 + 10},-15)`)
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('class', 'bar-main-title')
      .attr('font-size', themeParam.main_title_size2)
      .attr('font-family', themeParam.main_title_font2)
      .attr('fill', themeParam.main_title_color2)
      .text(themeParam.main_title2);

    //计算刻度标尺 最大值为0.1 最小值为0  0到0.1 的长度为300 ，所以当长度一般的时候此时的值为0.05
    const linerScale = d3
      .scaleLinear()
      .domain([0, rectScaleMax])
      .range([0, rect_W - 5]);
    // 所以坐标轴上的点
    const spot_arr = [
      0,
      Number(rectScaleMax) < 1
        ? Number(rectScaleMax).toFixed(2)
        : Number(rectScaleMax).toFixed(0),
    ];

    bar_container
      .append('g')
      .selectAll('.spot_arr')
      .data(spot_arr)
      .enter()
      .append('text')
      .text((d, i) => {
        return d;
      })
      .attr('transform', (d, i) => {
        return `translate(${i == 0 ? linerScale(d) + 10 : linerScale(d)},${
          yLines.length * gridSize_H + 20
        })`;
      })
      .attr('text-anchor', 'middle')
      .attr('fill', '#000000')
      .attr('font-family', 'Arial')
      .attr('font-size', '12px');

    //计算矩形框中的各条形图的位置
    let spot_obj_arr = [];
    for (let i = 0; i < importanceData.length; i++) {
      let spot_obj = {
        x: 10,
        y: i * gridSize_H + (gridSize_H * (1 / 5)) / 2,
        w: linerScale(Number.parseFloat(importanceData[i].value)),
        h: gridSize_H * (4 / 5),
        value: importanceData[i].value,
        name: importanceData[i].name,
      };
      spot_obj_arr.push(spot_obj);
    }

    bar_container
      .append('g')
      .attr('class', 'bars-lines')
      .selectAll('.bars-detail-lines')
      .data(spot_obj_arr)
      .enter()
      .append('rect')
      .attr('class', 'bars-detail-lines')
      .attr('x', (d) => {
        return d.x + 1.5;
      })
      .attr('y', (d) => {
        return d.y;
      })
      .attr('height', (d) => {
        return d.h;
      })
      .style('fill', chartParam.bar_color)
      .style('cursor', 'pointer')
      .on('mousemove', function (e) {
        d3.select('.tips-content')
          .style('display', 'block')
          .style(
            'left',
            d3.mouse(this)[0] +
              yLabels_node_length +
              xLines.length * gridSize_W +
              margin.left +
              20 +
              'px'
          )
          .style('top', d3.mouse(this)[1] + margin.top + 'px');
        d3.select('.samples-container').style('display', 'none');
        d3.select('.species-tips').text(e.name);
        d3.select('.value-tips').text(e.value);
      })
      .on('mouseout', () => {
        d3.select('.tips-content').style('display', 'none');
      })
      // .attr("width", 0)
      // .transition()
      // .duration(1500)
      .attr('width', (d) => {
        return d.w;
      });

    //数据的三个重要的值
    const data_tip = [
      d3.min(heatMapData, (d) => {
        return d.value;
      }),
      d3.median(heatMapData, (d) => {
        return d.value;
      }),
      d3.max(heatMapData, (d) => {
        return d.value;
      }),
    ];
    const data_tip_backup = [];
    data_tip.map((item) => {
      data_tip_backup.push(item.toFixed(1));
    });
    const colorScale = d3
      .scaleLinear()
      .domain(data_tip_backup)
      .range(color_list);
    heatMapData.sort((a, b) => {
      return a.value - b.value;
    });

    svg
      .append('g')
      .attr('class', 'rect-container')
      .selectAll('.rect')
      .data(heatMapData)
      .enter()
      .append('rect')
      .attr('class', (d) => {
        return `xLines${Number.parseInt(
          xLines.indexOf(d.samples) * gridSize_W
        )} yLines${Number.parseInt(yLines.indexOf(d.species) * gridSize_H)}`;
      })
      .attr('x', (d) => {
        return Number.parseInt(xLines.indexOf(d.samples) * gridSize_W);
      })
      .attr('y', (d) => {
        return Number.parseInt(yLines.indexOf(d.species) * gridSize_H);
      })
      .attr('id', (d) => {
        return d.value;
      })
      .attr('width', gridSize_W)
      .attr('height', gridSize_H)
      .style('cursor', 'pointer')
      .on('mousemove', function (e) {
        d3.selectAll(
          `.xLines${Number.parseInt(d3.select(this).attr('x'))}`
        ).style('opacity', 0.4);
        d3.selectAll(
          `.yLines${Number.parseInt(d3.select(this).attr('y'))}`
        ).style('opacity', 0.4);
        d3.select('.tips-content')
          .style('display', 'block')
          .style(
            'left',
            d3.mouse(this)[0] + yLabels_node_length + margin.left + 20 + 'px'
          )
          .style('top', d3.mouse(this)[1] + margin.top + 10 + 'px');
        d3.select('.samples-container').style('display', 'block');
        d3.select('.species-tips').text(e.species);
        d3.select('.samples-tips').text(e.samples);
        d3.select('.value-tips').text(e.value);
        d3.select(`.x-${stripscript(e.samples)}`).attr('fill', 'red');
        d3.select(`.y-${stripscript(e.species)}`).attr('fill', 'red');
      })
      .on('mouseout', function (e) {
        d3.select('.tips-content').style('display', 'none');
        d3.selectAll(
          `.xLines${Number.parseInt(d3.select(this).attr('x'))}`
        ).style('opacity', 1);
        d3.selectAll(
          `.yLines${Number.parseInt(d3.select(this).attr('y'))}`
        ).style('opacity', 1);
        d3.select(`.x-${stripscript(e.samples)}`).attr('fill', 'black');
        d3.select(`.y-${stripscript(e.species)}`).attr('fill', 'black');
      })
      .style('fill', (d) => {
        return colorScale(d.value);
      })
      .style('stroke', '#fefefe')
      .style('stroke-width', chartParam.add_grid ? '0.7px' : '0px')
      .style('opacity', 1);

    svg
      .append('g')
      .attr('class', 'main-title-container')
      .append('text')
      .attr('class', 'main-title-text')
      .text(themeParam.main_title)
      .attr('text-anchor', 'middle')
      .attr('font-size', themeParam.main_title_size)
      .attr('font-family', themeParam.main_title_font)
      .attr('fill', themeParam.main_title_color);

    svg
      .append('g')
      .attr('class', 'xaxis-title-container')
      .append('text')
      .attr('class', 'xaxis-title')
      .text(xaxisParam.x_title)
      .attr('text-anchor', 'middle')
      .attr('font-size', xaxisParam.x_title_size)
      .attr('font-family', xaxisParam.x_title_font)
      .attr('fill', xaxisParam.x_title_color);

    svg
      .append('g')
      .attr('class', 'yaxis-title-container')
      .append('text')
      .attr('class', 'yaxis-title')
      .text(yaxisParam.y_title)
      .attr('text-anchor', 'middle')
      .attr('font-size', yaxisParam.y_title_size)
      .attr('font-family', yaxisParam.y_title_font)
      .attr('fill', yaxisParam.y_title_color);

    const legend_container = svg.append('g').attr('class', 'legend-container');

    legend_container
      .append('text')
      .attr('transform', `translate(0,-10)`)
      .text(legendParam.legend_title)
      .attr('class', 'legend-title')
      .attr('text-anchor', 'start')
      .attr('font-size', legendParam.legend_title_size)
      .attr('font-family', legendParam.legend_title_font)
      .attr('fill', legendParam.legend_title_color);

    const defs = legend_container.append('defs');

    const linearGradient = defs
      .append('linearGradient')
      .attr('id', 'linearColor')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    linearGradient
      .append('stop')
      .attr('offset', '0%')
      .style('stop-color', color_list[2]);

    linearGradient
      .append('stop')
      .attr('offset', '50%')
      .style('stop-color', color_list[1]);

    linearGradient
      .append('stop')
      .attr('offset', '100%')
      .style('stop-color', color_list[0]);

    legend_container
      .append('rect')
      .attr('x', 0)
      .attr('y', 0)
      .attr('width', 10)
      .attr('height', 100)
      .style('fill', 'url(#' + linearGradient.attr('id') + ')');

    legend_container
      .append('g')
      .selectAll('.ledend_text')
      .data(data_tip_backup, (d) => {
        return d;
      })
      .enter()
      .append('text')
      .text((d) => {
        return d;
      })
      .attr('class', 'legend_text')
      .attr('x', 15)
      .attr('y', (d, i) => {
        if (i === 0) {
          return 100;
        } else if (i === 1) {
          return 55;
        } else {
          return 10;
        }
      })
      .attr('text-anchor', 'start')
      .attr('fill', legendParam.legend_text_color)
      .attr('font-size', legendParam.legend_text_size)
      .attr('font-family', legendParam.legend_text_font);

    var yLabels_node_length = d3
        .select('.yLabels-container')
        .node()
        .getBoundingClientRect().width,
      xLabels_node_length = d3
        .select('.xLabels-container')
        .node()
        .getBoundingClientRect().height;

    d3.select('#d3-InterHeatmapBar')
      .select('svg')
      .attr(
        'width',
        margin.left +
          yLabels_node_length +
          xLines.length * gridSize_W +
          rect_W +
          150
      )
      .attr(
        'height',
        margin.top + xLabels_node_length + yLines.length * gridSize_H + 50
      );

    d3.select('.rect-container').attr(
      'transform',
      `translate(${margin.left + yLabels_node_length},${margin.top})`
    );

    d3.select('.yLabels-container').attr(
      'transform',
      `translate(${margin.left + yLabels_node_length},${margin.top})`
    );

    d3.select('.xLabels-container').attr(
      'transform',
      `translate(${margin.left + yLabels_node_length},${margin.top})`
    );

    d3.select('.bar-container').attr(
      'transform',
      `translate(${
        yLabels_node_length + xLines.length * gridSize_W + margin.left
      },${margin.top})`
    );

    d3.select('.legend-container').attr(
      'transform',
      `translate(${
        margin.left +
        gridSize_W * xLines.length +
        yLabels_node_length +
        rect_W +
        30
      },${margin.top})`
    );

    d3.select('.main-title-text').attr(
      'transform',
      `translate(${
        margin.left + yLabels_node_length + (xLines.length * gridSize_W) / 2
      } 25)`
    );

    d3.select('.yaxis-title').attr(
      'transform',
      `translate(${20} ${
        (yLines.length * gridSize_H) / 2 + margin.top
      }) rotate(-90)`
    );
    d3.select('.xaxis-title').attr(
      'transform',
      `translate(${
        margin.left + yLabels_node_length + (gridSize_W * xLines.length) / 2
      } ${margin.top + gridSize_H * yLines.length + xLabels_node_length + 25})`
    );

    if (plot_data.group.length !== 0 && chartParam.isGroup) {
      const new_group_data = deepcopy(plot_data.group);
      new_group_data.forEach((item, index) => {
        item.length = item.data.length;
        item.prev_all_length = [];
        new_group_data.slice(0, index).forEach((data) => {
          item.prev_all_length.push(data.length);
        });
        item.prev_all_max = item.prev_all_length.reduce((prev, next) => {
          return prev + next;
        }, 0);
        category_color_group.forEach((item_color) => {
          if (item_color.name == item.group) {
            item.color = item_color.color;
          }
        });
      });
      svg
        .append('g')
        .attr('class', 'group-container')
        .attr(
          'transform',
          `translate(${margin.left + yLabels_node_length},${
            margin.top - group_height - 2
          })`
        )
        .selectAll('.rect_group')
        .data(new_group_data)
        .enter()
        .append('rect')
        .attr('x', (d) => {
          return gridSize_W * d.prev_all_max;
        })
        .attr('y', 0)
        .attr('width', (d) => {
          return gridSize_W * d.length;
        })
        .attr('height', group_height)
        .style('fill', (d) => {
          return d.color;
        });

      const group_legend_container = svg
        .append('g')
        .attr('class', 'group-legend-container')
        .attr(
          'transform',
          `translate(${
            margin.left +
            gridSize_W * xLines.length +
            yLabels_node_length +
            rect_W +
            80
          },${margin.top})`
        );

      group_legend_container
        .append('text')
        .attr('class', 'legend-group-detail')
        .text(legendParam.legend_title2)
        .attr('x', 12)
        .attr('y', 4)
        .attr('text-anchor', 'middle')
        .attr('fill', legendParam.legend_title_color2)
        .attr('font-size', legendParam.legend_title_size2)
        .attr('font-family', legendParam.legend_title_font2);

      group_legend_container
        .selectAll('.rect-group')
        .data(category_color_group)
        .enter()
        .append('rect')
        .attr('x', 0)
        .attr('y', (d, i) => {
          return i * 20;
        })
        .attr('height', 20)
        .attr('width', 20)
        .style('fill', (d, i) => {
          return category_color_group[i].color;
        });

      group_legend_container
        .selectAll('.text-group')
        .data(category_color_group)
        .enter()
        .append('text')
        .attr('class', 'group-text-detail')
        .text((d) => {
          return d.name;
        })
        .attr('y', (d, i) => {
          return i * 20 + 15;
        })
        .attr('x', 25)
        .attr('text-anchor', 'start')
        .attr('fill', legendParam.legend_text_color2)
        .attr('font-size', legendParam.legend_text_size2)
        .attr('font-family', legendParam.legend_text_font2);
    }
  };

  downloadButton = (value) => {
    const svg = document
      .querySelector('#d3-InterHeatmapBar')
      .querySelector('svg');
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson('transformer/svg', {
      source: xml,
      prefix: 'InterHeatmapBar',
      type: value,
      size: [svg.clientWidth, svg.clientHeight],
    }).then((res) => {
      window.location.href = res.data.file_url;
    });
  };

  callBackFile = (obj, type, index) => {
    let number = index >= 1 ? index + 1 : '';
    if (type == obj) {
      this.sampleFn();
    } else {
      this.setState({
        submitState: 0,
        [`data${number}`]: obj.data,
        [`columns${number}`]: obj.columns,
        [`plot_file_path${number}`]: obj.file_save_path,
      });
    }
  };

  clearFile = (value) => {
    this.state[`plot_file_path${value > 0 && value + 1}`] = '';
    if (value > 0) {
      this.state.columns2 = [];
      this.state.data2 = [];
    }
    this.forceUpdate();
  };

  collapseChange = (value) => {
    this.setState(
      {
        activeKey: value,
      },
      () => {
        this.colorSelectWrap();
      }
    );
  };

  modalContent = () => {
    this.setState({
      modalVisible: true,
    });
  };

  handleCancel = () => {
    this.setState({
      modalVisible: false,
    });
  };

  handleOk = (old_obj) => {
    const chartParam = this.state.chartParam;
    chartParam.color_name = old_obj.color_name;
    this.setState(
      {
        chartParam: chartParam,
        modalVisible: false,
        category_color: old_obj.category_color,
        old_obj: old_obj,
      },
      () => {
        this.resizeChange('modify');
      }
    );
  };

  modalContentGroup = () => {
    this.setState({
      modalVisible_group: true,
    });
  };

  handleCancel_group = () => {
    this.setState({
      modalVisible_group: false,
    });
  };

  handleOk_group = (old_obj) => {
    const chartParam = this.state.chartParam;
    chartParam.group_color = old_obj.color_name;
    this.setState(
      {
        chartParam: chartParam,
        modalVisible_group: false,
        category_color_group: old_obj.category_color,
        old_obj2: old_obj,
      },
      () => {
        this.resizeChange('modify');
      }
    );
  };

  render() {
    const {
      tab,
      plot_file_path,
      plot_file_path2,
      columns,
      data,
      columns2,
      data2,
      submitState,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      chartOpen,
      activeKey,
      modalVisible,
      category_color,
      resetColor,
      old_obj,
      modalVisible_group,
      category_color_group,
      old_obj2,
      resetColor_group,
      plot_data,
    } = this.state;
    const panelState = getTokenFn() !== null && chartOpen ? false : true;
    return (
      <div className="plot">
        <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: heatMapcoloArr,
            valueArr: heatMapColor,
            color_name: chartParam.color_name,
            reset: resetColor,
            old_obj: old_obj,
          }}
        />

        <ColorModalComponent
          {...{
            modalVisible: modalVisible_group,
            handleCancel: this.handleCancel_group,
            handleOk: this.handleOk_group,
            category_color: category_color_group,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartParam.group_color,
            reset: resetColor_group,
            old_obj: old_obj2,
          }}
        />
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />
            <div className="plot-content-img-box" id="plot-content-img-box">
              <div
                className="plot-content-img-download"
                style={{ paddingTop: '20px' }}
              >
                <div className="charts" id="d3-InterHeatmapBar">
                  <div className="tips-content">
                    <div className="samples-container">
                      <span>样品</span>
                      <span className="samples-tips"></span>
                    </div>
                    <div>
                      <span>物种</span>
                      <span className="species-tips"></span>
                    </div>
                    <div>
                      <span>数值</span>
                      <span className="value-tips"></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <ReconstructionMultipleUploadComponent
              tab={tab}
              uploadFileTile={['数据文件', '分组文件']}
              plot_file_path={plot_file_path}
              plot_file_path2={plot_file_path2}
              callBackFile={this.callBackFile}
              columns={columns}
              data={data}
              columns2={columns2}
              data2={data2}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
              isDelete={[1]}
              clearFile={this.clearFile}
            />

            <AdjustmentContainer tab={tab}>
              <CollapseContainer
                {...{
                  collapseChange: this.collapseChange,
                  activeKey: activeKey,
                }}
              >
                {PanelContainer(
                  '图表设置',
                  'chartParam',
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartColorSelect
                      {...{
                        param: chartParam,
                        param_name: 'chartParam',
                        name: 'color_name',
                        formValueChange: this.formValueChange,
                        modalContent: this.modalContent,
                        isModal: true,
                        selectList: heatMapcoloArr,
                      }}
                    />
                    {plot_data.group.length !== 0 ? (
                      <ChartRadioComponent
                        {...{
                          param_name: 'chartParam',
                          param: chartParam,
                          name: 'isGroup',
                          element_name: '显示分组',
                          formValueChange: (value) => {
                            this.formValueChange(
                              value,
                              'isGroup',
                              'chartParam'
                            );
                          },
                          radioArr: [
                            { name: '是', value: true },
                            { name: '否', value: false },
                          ],
                        }}
                      />
                    ) : null}
                    {plot_data.group.length !== 0 && chartParam.isGroup ? (
                      <ChartColorSelect
                        {...{
                          param: chartParam,
                          param_name: 'chartParam',
                          name: 'group_color',
                          formValueChange: this.formValueChange,
                          modalContent: this.modalContentGroup,
                          isModal: true,
                          selectList: coloArr,
                          element_name: '分组颜色',
                        }}
                      />
                    ) : null}
                    <ColorColpickComponent
                      {...{
                        classType: 'bar-color',
                        colpick_color: chartParam.bar_color,
                        title: '柱状图颜色',
                      }}
                    />
                    <ChartRadioComponent
                      {...{
                        param_name: 'chartParam',
                        param: chartParam,
                        name: 'latin_italics',
                        element_name: '是否斜体',
                        formValueChange: (value) => {
                          this.formValueChange(
                            value,
                            'latin_italics',
                            'chartParam'
                          );
                        },
                        radioArr: [
                          { name: '是', value: 'italic' },
                          { name: '否', value: 'normal' },
                        ],
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: chartParam,
                        param_name: 'chartParam',
                        name: 'width_coe',
                        element_name: '单元格宽度',
                        formValueChange: (value) => {
                          this.formValueChange(
                            value,
                            'width_coe',
                            'chartParam'
                          );
                        },
                        min: 1,
                        max: 10,
                        step: 0.5,
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: chartParam,
                        param_name: 'chartParam',
                        name: 'height_coe',
                        element_name: '单元格高度',
                        formValueChange: (value) => {
                          this.formValueChange(
                            value,
                            'height_coe',
                            'chartParam'
                          );
                        },
                        min: 1,
                        max: 10,
                        step: 0.5,
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  '主标题设置',
                  'themeParam',
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TextStyleComponent
                      {...{
                        param: themeParam,
                        param_name: 'themeParam',
                        title: 'main_title',
                        title_font: 'main_title_font',
                        title_size: 'main_title_size',
                        formValueChange: this.formValueChange,
                        classType: 'theme-color',
                        color_key: 'main_title_color',
                        element_title: '主标题',
                      }}
                    />
                    <TextStyleComponent
                      {...{
                        param: themeParam,
                        param_name: 'themeParam',
                        title: 'main_title2',
                        title_font: 'main_title_font2',
                        title_size: 'main_title_size2',
                        formValueChange: this.formValueChange,
                        classType: 'theme-color2',
                        color_key: 'main_title_color2',
                        element_title: '柱状图标题',
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  'X轴设置',
                  'xaxisParam',
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TextStyleComponent
                      {...{
                        param: xaxisParam,
                        param_name: 'xaxisParam',
                        title: 'x_title',
                        title_font: 'x_title_font',
                        title_size: 'x_title_size',
                        formValueChange: this.formValueChange,
                        classType: 'xaxis-color',
                        color_key: 'x_title_color',
                      }}
                    />
                    <TagStyleComponent
                      {...{
                        param: xaxisParam,
                        param_name: 'xaxisParam',
                        text_font: 'x_text_font',
                        text_size: 'x_text_size',
                        formValueChange: this.formValueChange,
                        classType: 'xaxis-text-color',
                        color_key: 'x_text_color',
                        isTag: true,
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  'Y轴设置',
                  'yaxisParam',
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TextStyleComponent
                      {...{
                        param: yaxisParam,
                        param_name: 'yaxisParam',
                        title: 'y_title',
                        title_font: 'y_title_font',
                        title_size: 'y_title_size',
                        formValueChange: this.formValueChange,
                        classType: 'yaxis-color',
                        color_key: 'y_title_color',
                      }}
                    />
                    <TagStyleComponent
                      {...{
                        param: yaxisParam,
                        param_name: 'yaxisParam',
                        text_font: 'y_text_font',
                        text_size: 'y_text_size',
                        formValueChange: this.formValueChange,
                        classType: 'yaxis-text-color',
                        color_key: 'y_text_color',
                        isTag: true,
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  '图例设置',
                  'legendParam',
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TagStyleComponent
                      {...{
                        param: legendParam,
                        param_name: 'legendParam',
                        text_font: 'legend_text_font',
                        text_size: 'legend_text_size',
                        formValueChange: this.formValueChange,
                        classType: 'legend-text-color',
                        color_key: 'legend_text_color',
                        isTag: true,
                        element_title: '图例标签',
                      }}
                    />
                    {plot_data.group.length !== 0 && chartParam.isGroup ? (
                      <TagStyleComponent
                        {...{
                          param: legendParam,
                          param_name: 'legendParam',
                          text_font: 'legend_text_font2',
                          text_size: 'legend_text_size2',
                          formValueChange: this.formValueChange,
                          classType: 'legend-text-color2',
                          color_key: 'legend_text_color2',
                          isTag: true,
                          element_title: '分组图例标签',
                        }}
                      />
                    ) : null}
                  </PanelList>
                )}
              </CollapseContainer>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default InterHeatmapBar;
