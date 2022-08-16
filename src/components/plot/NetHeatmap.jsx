import React, { Component } from "react";
import { Collapse, Icon, message, Spin } from "antd";
import Zmage from "react-zmage";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { cloudPlotMsgSuccess, fontSize, reD } from "../../utils/utils";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";


import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
    handleFetchGet,
    handleFetchPut,
    handleFetchPostJson
} from "../../request/request";
import { storageFn, columnsData } from "../../utils/utils";



import {
    SelectNode,
    RelationModal,
    SelectComponent,
    TooltipComponent,
    SingleCheckbox,
    CloudTitleComponent,
    CustomColorComponent,
    TableSubmitComponent,
    PureFileUploadComponent,
    MultiCheckedIconOtherComponent
} from "../common/plotCommon/PlotComponent";
import {
    RadioWordwrap,
    InputAddonComponent,
    SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";

import YunbeiCountContainer from "./../common/plotCommon/YunbeiCountContainer";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";
import cloudApi from "../../fetch/newCloudPlot";
import fetch from "../../fetch/fetch";

import { discreteColors_first, discreateColorIconSpecies, gradientColor_second } from './../../utils/colorsSet'


import { history } from "../../App";          //忘记这个会导致提交失败
import $ from "jquery";

const { Panel } = Collapse;


let timer = null;
let timerInput = null;

const sigthressizeRe = /^([1-9]|10)?$/;
const axislabelsizeRe = /^(([1-3][0-9]?)?|[1-9]|40)$/;
const linksizeRe = /^([1-9]+[0-9]*)?$|^([1-9]+[0-9]*\.?[0-9]*)?$|^[0]\.?$|^([0]\.\d*)?$/;
const diagangleRe = /^(-?\d{0,2})$/;;





const TitleComponent = () => {
    return <span>数据文件</span>
};

const multiTableListArr = ['数据文件', '因子文件'];

const tableObj = {
    0: ['columns', 'dataSource'],
    1: ['groupColumns', 'groupDataSource']
}

const submitClass = {
    2: " fuc-style-submit--disable",
    0: " linear-gradient-btn-hover",
    1: " linear-gradient-btn"
};
const specdistmethodArr = [
    {
        name: 'manhattan',
        value: 'manhattan'
    },
    {
        name: 'euclidean',
        value: 'euclidean'
    },
    {
        name: 'canberra',
        value: 'canberra'
    },
    {
        name: 'bray',
        value: 'bray'
    },
    {
        name: 'kulczynski',
        value: 'kulczynski'
    },
    {
        name: 'jaccard',
        value: 'jaccard'
    },
    {
        name: 'gower',
        value: 'gower'
    },
    {
        name: 'altGower',
        value: 'altGower'
    },
    {
        name: 'binomial',
        value: 'binomial'
    },
    {
        name: 'mahalanobis',
        value: 'mahalanobis'
    },
]
const showText = {
    TRUE: true,
    FALSE: false
};

const showTextReverse = {
    true: "TRUE",
    false: "FALSE"
};
const envscaleArr = [
    {
        name: "否",
        value: false
    },
    {
        name: "是",
        value: true
    }

]

const correlatemethoddArr = [
    {
        name: 'pearson',
        value: 'pearson'
    },
    {
        name: 'spearman',
        value: 'spearman'
    },
    {
        name: 'kendall',
        value: 'kendall'
    },
]

const netheatColorarrs = [
    // {
    //     name: "离散色",
    //     value: "disperse_color"
    // },
    // ...discreteColors_first,
    // ...discreateColorIconSpecies,
    // {
    //     name: "渐变色",
    //     value: "gradient_color"
    // },
    ...gradientColor_second
];

const heatmapArr = [
    {
        icon: "icon-g_top_right",
        iconActive: "icon-top_right",
        value: "upper",
        title: "右上角"
    },
    {
        icon: "icon-g_top_left",
        iconActive: "icon-top_left",
        value: "lower",
        title: "左下角"
    }
]
const heatmapcoloronlyArr = [
    {
        name: "格子大小+颜色",
        value: false
    },
    {
        name: "颜色",
        value: true
    }
]
const showsigthresArr = [
    {
        name: "星号+r值",
        value: "all"
    },
    {
        name: "星号",
        value: "sig"
    },
    {
        name: "无",
        value: "none"
    }
]
const blurValueObj = {
    sig_thres_size: 5,
    axis_label_size: 20,
    diag_label_size: 20,
    diag_label_angle: 0,
    link_label_size: 20,
    link_size_min: 0.5,
    link_size_max: 5,
    diag_label_angle: 0
}

const linkcolorColorarrs = [
    ...discreteColors_first,
    ...discreateColorIconSpecies,
]
const legendpositionArr = [
    {
        name: "左边",
        value: "left"
    },
    {
        name: "左下角",
        value: "left-bottom"
    },
    {
        name: "左上角",
        value: "left-top"
    },
    {
        name: "右下角",
        value: "right-bottom"
    },
    {
        name: "右上角",
        value: "right-top"
    },
    {
        name: "右边",
        value: "right"
    },
]

export default class CirHeatmap extends Component {
    state = {
        tab: 0,
        tab1: 0,
        error: "",
        error1: "",
        updateState: 0,
        updateState1: 0,
        loading: false,
        project_id: "",
        submitState: 0,
        sample_path: "",
        sample_path1: "",
        cloudFile: false,
        cloudFile1: false,
        plot_file_path: "",
        plot_file_path1: "",
        uploadState: false,
        uploadState1: false,
        isFontweight: false,
        isFontweight1: false,
        submitTxt: "提交绘图",
        updateTxt: "更新绘图",
        tableVisible: false,
        multiTableActive: 0,


        columns: [],
        dataSource: [],
        groupColumns: [],
        dataSource: [],
        groupDataSource: [],
        plotImg: "",
        downloadUrl: {},
        submitStatus: true,

        specSelect: [
            // {
            //     group: 'AA',
            //     checked: true,
            //     children: [
            //         {
            //             label: 'aa'
            //         },
            //         {
            //             label: 'bb'
            //         },
            //         {
            //             label: 'cc'
            //         },
            //     ]
            // },
            // {
            //     group: 'BB',
            //     checked: true,
            //     children: [
            //         {
            //             label: 'aa'
            //         },
            //         {
            //             label: 'bb'
            //         },
            //         {
            //             label: 'cc'
            //         },
            //     ]
            // },
        ],
        specSelectList: [
            // {
            //     label: '11',
            //     checked: true,
            // },
            // {
            //     label: '22',
            //     checked: true,
            // },
            // {
            //     label: '11',
            //     checked: false,
            // },
            // {
            //     label: '22',
            //     checked: true,
            // },
            // {
            //     label: '11',
            //     checked: false,
            // },
            // {
            //     label: '22',
            //     checked: true,
            // },
            // {
            //     label: '11',
            //     checked: true,
            // },
            // {
            //     label: '1111',
            //     checked: true,
            // },

            // {
            //     label: '1111',
            //     checked: true,
            // },

            // {
            //     label: '11111',
            //     checked: true,
            // },


        ],
        relationVisible: false,

        spec_dist_method: "bray",//丰度算法
        env_scale: "FALSE",//是否标准化
        env_dist_method: "euclidean",//因子距离算法
        correlate_method: "pearson",//因子丰度算法
        heatmap_color: "Bwr",//热图颜色
        heatmap_grid_color: "#000000",//边框色
        heatmap_location: "upper",//热图位置
        heatmap_coloronly: "FALSE",//相关性表示

        show_sig_thres: "all",//显著性 标签类型
        sig_thres_size: 5,//标签大小
        sig_thres_color: "#000000",//标签颜色
        show_axis_label: "TRUE",//是否显示行列标签
        axis_label_color: "#000000",//标签颜色
        axis_label_size: 20,//标签字号

        show_diag_label: "TRUE",//是否显示对角线标签
        diag_label_color: "#000000",//标签颜色
        diag_label_size: 20,//标签字号
        diag_label_angle: 0,//旋转角度

        link_color: "NEJM",//网络图连线颜色
        link_size_min: 0.5,//最小值
        link_size_max: 5,//最大值
        show_link_label: "TRUE",//是否显示连线节点标签
        link_label_color: "#000000",//节点标签颜色
        link_label_size: 20,//节点标签字号

        show_legend: "TRUE",//是否显示图例
        legend_position: "right",//图例位置
        cor_legend_title: "",//图例标题
        r_legend_title: "",//相关性图例标题
        p_legend_title: "",//显著性图例标题
        activeKey: [],//控制图表调整分组的开关



    }
    componentDidMount() {
        const { state } = this.props.location;
        if (state && state.project_id) {
            this.sampleFn("preview");
            this.resultPreview(state.project_id);
            this.setState({
                project_id: state.project_id
            });
        } else if (sessionStorage.getItem("NetHeatmap")) {
            this.setState({
                loading: false,
                ...JSON.parse(sessionStorage.getItem("NetHeatmap")),
                tableVisible: false

            });
        } else {
            this.sampleFn("default");
        }

        // this.collapseChange(["heatSet", "neheatmapSet"]);
    }

    componentDidUpdate() {
        if (this.state.cloudFile && this.props.args.path) {
            this.setState(
                {
                    submitState: 0,
                    cloudFile: false,
                    plot_file_path: this.props.args.path
                },
                () => {
                    this.cloudFileFn(this.props.args.path, "env_data");
                }
            );
        }
        if (this.state.cloudFile1 && this.props.args.path) {
            this.setState(
                {
                    submitState: 0,
                    cloudFile1: false,
                    plot_file_path1: this.props.args.path
                },
                () => {
                    this.cloudFile1Fn(this.props.args.path, "spec_data");
                }
            );
        }
    }

    componentWillUnmount() {
        clearTimeout(timer);
        clearTimeout(timerInput);

        sessionStorage.removeItem("NetHeatmap");
    }



    // 右侧图表数据、图表调整
    tabFn = index => {
        this.setState({
            tab: index,
            tab1: index
        });
    };

    // 图表展开折叠
    collapseChange = key => {
        this.setState({
            activeKey: key
        })
        if (key.includes("heatSet")) {
            this.setState({}, () => {
                this.bindColpickMethods(
                    "#chartSet-heatmap-border-color",
                    "heatSet",
                    "heatmap_grid_color",
                );
                this.bindColpickMethods(
                    "#heatSet-nethtat-label-color",
                    "heatSet",
                    "sig_thres_color",
                );
                this.bindColpickMethods(
                    "#netheatSet-label-color",
                    "heatSet",
                    "axis_label_color",
                );
                this.bindColpickMethods(
                    "netheatSet-diaglabel-color",
                    "heatSet",
                    "diag_label_color",
                );
            });
        }
        if (key.includes("neheatmapSet")) {
            this.setState({}, () => {
                this.bindColpickMethods(
                    "#netheatSet-linklabel-color",
                    "neheatmapSet",
                    "link_label_color"
                );
            });
        }

    };

    bindColpickMethods = (type, obj_name, name) => {
        const obj = this.state;
        $(type).colpick({
            layout: "rgbhex",
            livePreview: true,
            color: obj[name],
            onSubmit: (hsb, hex, rgb, el) => {
                if (this.state.loading) {
                    message.warning("正在加载中，请稍后再试！");
                    return;
                }
                this.setState({
                    [name]: "#" + hex
                });
                $(el).colpickHide();
            }
        });
    };

    // 示例接口
    sampleFn = type => {
        handleFetchGet(cloudApi.NetHeatmap)
            .then(({ data }) => {
                if (data.code === 2000) {
                    let obj = {};
                    if (type === "default") {
                        let specSelect = [
                            {
                                group: 'Node',
                                checked: true,
                                children: []
                            }
                        ];
                        let specSelectList = [];
                        data.spec_data_colnames.forEach(item => {
                            specSelectList.push({
                                label: item,
                                checked: false
                            });
                            specSelect[0].children.push({
                                label: item
                            })
                        })
                        // console.log(data.spec_data_colnames);
                        const tableObj1 = columnsData(data.spec_data);
                        const tableObj2 = columnsData(data.env_data);
                        // const tableObj2 = columnsData(data.spec_data);
                        obj = {
                            specSelect,
                            specSelectList,
                            downloadUrl: {
                                ...data.sample_data
                            },
                            columns: tableObj1.columns,
                            dataSource: tableObj1.data,
                            groupColumns: tableObj2.columns,
                            groupDataSource: tableObj2.data,
                            plot_file_path: data.spec_data.data_path,
                            plot_file_path1: data.env_data.data_path,
                            // plot_file_path1: data.spec_data.data_path,

                            // specSelectList: data.spec_data_colnames,

                            plotImg:
                                data.sample_data.png.preview + "?random=" + new Date().getTime()
                        };
                    }
                    obj.submitState = 0;
                    obj.sample_path = data.env_data.data_path;
                    obj.sample_path1 = data.spec_data.data_path;
                    this.setState(obj);
                } else {
                    message.error(data.message);
                }
            })
            .catch(err => {
                message.error("获取数据失败！");
            });
    };

    // 云端接口
    cloudFileFn = path => {
        handleFetchPostJson(fetch.select_pdata, {
            select_path: path
        })
            .then(({ data }) => {
                let stateObj = {};
                let disappear = {};
                if (data.code === 2000) {
                    let dataObj = columnsData({
                        show_data: data.show_data
                    });
                    stateObj = {
                        submitState: 0,
                        uploadState: true,
                        isFontweight: true,
                        error: "文件上传成功！",
                        columns: dataObj.columns,
                        dataSource: dataObj.data,
                        plot_file_path: data.data_path
                    };
                    disappear = {
                        error: "",
                        uploadState: false
                    };
                } else {
                    stateObj = {
                        uploadState: false,
                        error: data.message
                    };
                }
                this.setState(stateObj, () => {
                    if (data.code !== 2000) return;
                    timer = setTimeout(() => {
                        this.setState(disappear);
                    }, 3000);
                });
            })
            .catch(err => {
                message.error("获取失败！");
            });
    };
    // 分组 云端
    cloudFile1Fn = path => {
        handleFetchPostJson(fetch.select_pdata, {
            select_path: path
        })
            .then(({ data }) => {
                let stateObj1 = {};
                let disappear1 = {};
                if (data.code === 2000) {
                    let dataObj1 = columnsData({
                        show_data: data.show_data
                    });
                    stateObj1 = {
                        submitState: 0,
                        uploadState1: true,
                        isFontweight1: true,
                        error1: "文件上传成功！",
                        groupColumns: dataObj1.columns,
                        groupDataSource: dataObj1.data,
                        plot_file_path1: data.data_path
                    };
                    disappear1 = {
                        error1: "",
                        uploadState1: false
                    };
                } else {
                    stateObj1 = {
                        uploadState1: false,
                        error1: data.message
                    };
                }
                this.setState(stateObj1, () => {
                    if (data.code !== 2000) return;
                    timer = setTimeout(() => {
                        this.setState(disappear1);
                    }, 3000);
                });
            })
            .catch(err => {
                message.error("获取失败！");
            });
    };

    // 本地上传
    localUpload = (type, data) => {
        if (type === "error") {
            this.setState({
                error: data
            });
        } else {
            if (data.code === 2000) {
                const tableObj = columnsData(data);
                this.setState(
                    {
                        submitState: 0,
                        uploadState: true,
                        isFontweight: true,
                        error: "文件上传成功！",
                        columns: tableObj.columns,
                        dataSource: tableObj.data,
                        plot_file_path: data.file_save_path
                    },
                    () => {
                        timer = setTimeout(() => {
                            this.setState({
                                error: "",
                                uploadState: false
                            });
                        }, 3000);
                    }
                );
            } else {
                this.setState({
                    error: data.message
                });
            }
        }
    };
    //分组文件 本地上传
    localUpload1 = (type, data) => {
        if (type === "error1") {
            this.setState({
                error1: data
            });
        } else {
            if (data.code === 2000) {
                const tableObj = columnsData(data);
                this.setState(
                    {
                        submitState: 0,
                        uploadState1: true,
                        isFontweight1: true,
                        error1: "文件上传成功！",
                        groupColumns: tableObj.columns,
                        groupDataSource: tableObj.data,
                        plot_file_path1: data.file_save_path
                    },
                    () => {
                        timer = setTimeout(() => {
                            this.setState({
                                error1: "",
                                uploadState1: false
                            });
                        }, 3000);
                    }
                );
            } else {
                this.setState({
                    error1: data.message
                });
            }
        }
    };

    // 结果预览
    resultPreview = id => {
        handleFetchGet(`${cloudApi.NetHeatmap}/${id}`)
            .then(({ data }) => {
                if (data.code === 2000) {
                    const dataObj = columnsData(data.env_file);
                    const dataObj1 = columnsData(data.spec_file);

                    this.setState(
                        {
                            tab: 1,
                            tab1: 1,
                            project_id: id,
                            updateState: 2,
                            submitState: 2,
                            downloadUrl: {
                                ...data.plot_data
                            },

                            ...data.param_data,
                            columns: dataObj.columns,
                            dataSource: dataObj.data,
                            groupColumns: dataObj1.columns,
                            groupDataSource: dataObj1.data,
                            plot_file_path: data.env_file.path,
                            plot_file_path1: data.spec_file.data_path,
                            plotImg:
                                data.plot_data.png.preview + "?random=" + new Date().getTime()
                        },
                        () => {
                            sessionStorage.setItem("NetHeatmap", JSON.stringify(this.state));
                        }
                    );
                } else {
                    message.error(data.message);
                }
            })
            .catch(err => {
                message.error("获取失败！");
            });
    };

    // 提交分析
    submitImg = () => {
        const { loading, submitState, plot_file_path, plot_file_path1 } = this.state;
        if (!storageFn("token")) {
            this.props.args.showPopup(1);
            return;
        } else if (submitState || loading) {
            return;
        } else if (!plot_file_path) {
            message.warning("请上传数据文件！");
            return;
        }

        let params = this.saveArg();
        if (!params.spec_select.length) {
            message.warning('关联节点至少选中一个！')
            return;
        }

        this.setState({
            // loading: true,
            submitState: 1,
            submitTxt: "绘图中..."
        });
        handleFetchPostJson(cloudApi.NetHeatmap, {
            spec_file: plot_file_path,
            env_file: plot_file_path1,
            plot_param: params
        })
            .then(({ data }) => {
                let obj = {};
                if (data.code === 2000) {
                    history.replace(location.pathname);
                    cloudPlotMsgSuccess(data.project_id);

                    // if (type === "default") {
                    //     let spec_select = [
                    //         {
                    //             name: 'Node',
                    //             checked: true,
                    //             children: []
                    //         }
                    //     ];
                    //     let specSelectList = [];
                    //     data.spec_data_colnames.forEach(item => {
                    //         specSelectList.push({
                    //             value: item,
                    //             checked: false
                    //         });
                    //         spec_select[0].children.push({
                    //             value: item
                    //         })
                    //     })
                    // }



                    // obj = {
                    //     spec_select,
                    //     specSelectList,
                    //     // tab: 1,
                    //     // tab1: 1,
                    //     // updateState: 2,
                    //     updateState: 0,
                    //     submitState: 0,
                    //     caculationStatus: !!plot_file_path1,
                    //     // downloadUrl: {
                    //     //    ...data.plot_data
                    //     // },
                    //     project_id: data.project_id,
                    //     // plotImg:
                    //     //    data.plot_data.png.preview + "?random=" + new Date().getTime()
                    //     // submitStatus:
                    //     //   plot_data.length && plot_data[0].length !== 2 ? true : false
                    // };
                    // message.success("绘图成功！");
                } else {
                    message.error(data.message);
                }
                this.setState(
                    {
                        // ...obj,
                        loading: false,
                        submitState: 0,
                        submitTxt: "提交绘图",
                        // submitState: data.code === 2000 ? 2 : 0
                    },
                    () => {
                        if (data.code === 2000) {
                            sessionStorage.setItem("NetHeatmap", JSON.stringify(this.state));
                        }
                    }
                );
            })
            .catch(err => {
                message.error("提交失败！");
                this.setState({
                    submitState: 0,
                    loading: false,
                    submitTxt: "提交绘图"
                });
            });
    };

    // 更新
    updateFn = () => {
        const { project_id, loading } = this.state;
        if (!project_id || loading) return;
        let params = this.saveArg();
        if (!params.spec_select.length) {
            message.warning('关联节点至少选中一个！')
            return;
        }

        this.setState({
            // loading: true,
            updateState: 1,
            updateTxt: "更新中..."
        });
        handleFetchPut(cloudApi.NetHeatmap, {
            project_id: project_id,
            plot_param: params
        })
            .then(({ data }) => {
                if (data.code === 2000) {
                    history.replace(location.pathname);
                    cloudPlotMsgSuccess(data.project_id);
                    // this.setState({
                    // downloadUrl: {
                    //    ...data.plot_data
                    // },
                    // plotImg:
                    //    data.plot_data.png.preview + "?random=" + new Date().getTime()
                    // });
                    // message.success("更新成功！");
                } else {
                    message.error(data.message);
                }
                this.setState(
                    {
                        loading: false,
                        updateState: 2,
                        updateTxt: "更新绘图"
                    },
                    () => {
                        if (data.code === 2000) {
                            sessionStorage.setItem("NetHeatmap", JSON.stringify(this.state));
                        }
                    }
                );
            })
            .catch(err => {
                this.setState({
                    updateState: 2,
                    loading: false,
                    updateTxt: "更新绘图"
                });
                message.error("更新失败！");
            });
    };

    // 下载
    downloadButton = type => {
        let { downloadUrl } = this.state;
        if (!downloadUrl[type]) {
            message.warning("暂无数据！");
            return;
        }
        location.href = downloadUrl[type].down_url;
    };
    // 文件上传选择
    fileTab = index => {
        if (index === 2) {
            this.setState({
                cloudFile: true
            });
            this.props.args.cloudFile(1);
        } else if (index === 3) {
            this.sampleFn("default");
        }
    };
    // 分组
    fileTab1 = index => {
        if (index === 2) {
            this.setState({
                cloudFile1: true
            });
            this.props.args.cloudFile(1);
        } else if (index === 3) {
            this.sampleFn("default");
        }
    };
    onChange = e => {
        console.log("radio checked", e.target.value);
        this.setState({
            value: e.target.value
        });
    };

    // 选择类
    selectChange = (value, name, type) => {
        console.log(value, name)
        let obj = {};
        if (name === "env_scale" || name === "heatmap_coloronly" || name === "show_axis_label" || name === "show_diag_label" || name === "show_link_label" || name === "show_legend") {
            obj[name] = showTextReverse[value]
        }
        else {
            obj[name] = value;
            if (name === 'plot_file_path1') {
                obj.submitState = 0
            }
        }

        this.setState({
            // [name]: name === "heatmap_color" ? bpColor[value] : name === 'scale' ? showTextReverse[value] : value,
            ...obj
        });
    };

    clickChange = (key, value, type, inputValue) => {
        console.log(key, value, type);
        let obj = {};
        let { specSelect, specSelectList } = this.state;

        if (type === 'specSelect' || type === 'specSelectList') {
            this.state[type][key].checked = !value;
            obj[type] = this.state[type];
        } else if (key === 'del') {
            specSelect = specSelect.filter(item => item.checked === false);
            obj.specSelect = specSelect;
        } else if (key === 'plus') {
            obj.relationVisible = true;
        } else if (key === 'relationVisible') {
            obj[key] = value;
            if (type === 'ok') {
                let arr = specSelectList.filter(item => item.checked === true);
                console.log(arr);
                console.log(specSelect);
                specSelect.push({
                    group: inputValue,
                    checked: true,
                    children: arr
                })
                obj.specSelect = specSelect;
            }
            specSelectList.forEach(item => {
                item.checked = false;
            });
            obj.specSelectList = specSelectList;
        }
        console.log(obj);
        this.setState(obj)

    }

    inputChange = (value, name) => {
        // console.log(value, name)
        if (name === "sig_thres_size") {
            if (!sigthressizeRe.test(value)) return;
        } else if (name === "axis_label_size") {
            if (!axislabelsizeRe.test(value)) return;
        } else if (name === "diag_label_size") {
            if (!axislabelsizeRe.test(value)) return;
        } else if (name === "link_label_size") {
            if (!axislabelsizeRe.test(value)) return;
        } else if (name === "link_size_min" || name === "link_size_max") {
            if (!linksizeRe.test(value)) return;
        } else if (name === "diag_label_angle") {
            if (!diagangleRe.test(value)) return;
        }
        this.setState({
            [name]: value
        });
    };



    blurChange = (value, key) => {
        console.log(value, key);
        if (key === "sig_thres_size") {
            if (!(value && sigthressizeRe.test(value))) {
                value = blurValueObj[key]
            }
        } else if (key === "axis_label_size" && !(value && axislabelsizeRe.test(value) && value > 4)) {
            value = blurValueObj[key]
        } else if (key === "diag_label_size" && !(value && axislabelsizeRe.test(value) && value > 4)) {
            value = blurValueObj[key]
        } else if (key === "link_label_size" && !(value && axislabelsizeRe.test(value) && value > 4)) {
            value = blurValueObj[key]
        }
        else if ((key === "link_size_min" || key === "link_size_max") && !(value && linksizeRe.test(value) && value >= 0.5 && value <= 10)) {
            value = blurValueObj[key]
        } else if (key === "diag_label_angle" && !(value && diagangleRe.test(value) && -90 <= value && value <= 90)) {
            value = blurValueObj[key]
        }
        this.setState({
            [key]: value
        });
    };

    stateChange = () => {
        this.sampleFn("default");
        this.setState({
            updateState: 0,
            activeKey: []
        })
    }

    projectCallBack = (value, type) => {
        if (type == "change") {
            this.setState({
                project_id: value
            });
            if (value == "") {
                this.stateChange()
            } else {
                this.resultPreview(value);
            }
        } else {
            if (value) {
                this.setState({
                    project_id: ""
                });
                this.stateChange()

            }
        }
    };

    // 保存参数
    saveArg = () => {
        const {
            tab,
            tab1,
            loading,
            iconArr,
            uploadState,
            cloudFile,
            cloudFile1,
            sample_path,
            sample_path1,
            isFontweight1,
            isFontweight,
            plot_file_path,
            plotImg,
            groupShow,
            submitStatus,
            error,
            error1,
            submitState,
            updateState,
            updateState1,
            columns,
            submitTxt,
            dataSource,
            downloadUrl,
            project_id,
            updateTxt,
            tableVisible,
            groupColumns,
            groupDataSource,
            uploadState1,
            activeKey,

            ...other
        } = this.state;
        let spec_select = [];
        let arr = other.specSelect.filter(item => item.checked === true)
        arr.forEach(item => {
            let obj = {
                node: item.group,
                values: []
            };
            item.children.forEach(value => {
                obj.values.push(value.label)
            });
            spec_select.push(obj)
        });

        let obj = {};
        let keys = ['sig_thres_size', "axis_label_size", "diag_label_size", "diag_label_angle", "link_size_min", "link_size_max", "link_label_size"];
        keys.forEach(item => {
            obj[item] = Number(other[item])
        })

        return {
            ...other,
            ...obj,
            spec_select,
        };
    };
    render() {
        const {
            tab,
            tab1,
            loading,
            updateState,
            uploadState,
            uploadState1,
            sample_path,
            isFontweight,
            isFontweight1,
            plot_file_path,
            plot_file_path1,
            sample_path1,

            plotImg,
            updateTxt,
            error,
            error1,
            submitState,
            submitTxt,
            specSelect,
            specSelectList,
            relationVisible,


            spec_dist_method,
            env_scale,
            env_dist_method,
            correlate_method,
            heatmap_color,
            heatmap_grid_color,
            heatmap_coloronly,
            show_sig_thres,
            sig_thres_size,
            sig_thres_color,
            heatmap_location,
            show_axis_label,
            axis_label_color,
            axis_label_size,
            show_diag_label,
            diag_label_color,
            diag_label_size,
            diag_label_angle,
            link_color,
            link_size_min,
            link_size_max,
            show_link_label,
            link_label_color,
            link_label_size,

            show_legend,
            legend_position,
            cor_legend_title,
            r_legend_title,
            p_legend_title,
            project_id,
            activeKey,


            multiTableActive,
        } = this.state
        return (
            <div className="plot">
                <div className="plot-content">
                    <div className="plot-content-item1">
                        {/* 绘图标题 */}
                        <CloudTitleComponent
                            helpBool={true}
                            title="网络热图"
                            helpTitle="绘图指南"
                            resultBool={true}
                            downloadState={true}
                            downloadButton={this.downloadButton}
                        />

                        <ProjectSelectComponent
                            {...{
                                project_id: project_id,
                                projectCallBack: this.projectCallBack
                            }}
                        />
                        {/* 表格数据 */}
                        <div className="pc-item1-img">
                            <div
                                id="pci-img-diagram"
                                className="pci-img-diagram"
                                style={{
                                    position: "absolute",
                                    width: "100%",
                                    height: "100%",
                                    textAlign: "center"
                                }}
                            >
                                <Spin
                                    tip="正在加载中..."
                                    spinning={loading}
                                    wrapperClassName="spin-loading-lollipop"
                                >
                                    <Zmage
                                        src={plotImg}
                                        style={{
                                            width: "65%"
                                        }}
                                        className="pcii-diagram-zmage"
                                    />
                                </Spin>
                            </div>
                        </div>
                    </div>
                    <div className="plot-content-item2">
                        {/* 表头 */}
                        <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
                        {/* 文件上传 */}
                        <div style={{ maxHeight: 'calc(100vh - 278px)', overflow: 'auto' }}>
                            <PureFileUploadComponent
                                tab={tab}
                                error={error}
                                uploadSubtitle={<TitleComponent />}
                                fileTab={this.fileTab}
                                uploadState={uploadState}
                                sample_path={sample_path}
                                isFontweight={isFontweight}
                                plot_file_path={plot_file_path}
                                uploadCallback={this.localUpload}
                                boxStyle={{
                                    marginTop: 20,
                                }}
                                titleStyle={{
                                    marginBottom: 10
                                }}

                            />
                            <PureFileUploadComponent
                                tab={tab1}
                                error={error1}
                                // inputEnable={true}
                                uploadTitleHide={true}
                                uploadSubtitle="因子文件"
                                fileTab={this.fileTab1}
                                uploadState={uploadState1}
                                sample_path={sample_path1}
                                isFontweight={isFontweight1}
                                plot_file_path={plot_file_path1}
                                uploadCallback={this.localUpload1}
                                inputChange={e => this.selectChange(e.target.value, 'plot_file_path1')}

                                boxStyle={{
                                    marginTop: 0
                                }}
                            />


                            {/* 表格数据 */}
                            <TableSubmitComponent
                                tab={tab}
                                columns={this.state[tableObj[multiTableActive][0]]}
                                multiTableActive={multiTableActive}
                                multiTableClick={(value, index) => this.selectChange(index, 'multiTableActive')}
                                multiTableList={multiTableListArr}
                                textareaHide={true}
                                tooltipVisible={true}
                                submitTxt={submitTxt}
                                dataSource={this.state[tableObj[multiTableActive][1]]}
                                dataSourceTitle="数据预览"
                                submitImg={this.submitImg}
                                submitHide={true}
                                // submitState={submitState}
                                // onCancelBtn={true}
                                tooltipStyle={{
                                    marginBottom: 10
                                }}
                                tableBoxStyle={{
                                    marginTop: 0
                                }}
                                tabStyle={{
                                    marginTop: 0
                                }}
                                tooltipTxt="下框仅展示部分上传数据"
                                onCancel={() => this.selectChange(true, "tableVisible")}
                            />

                        </div>
                        <div
                            className={`fu-component-style-submit ${tab ? 'hide' : ''}`}
                        >
                            <YunbeiCountContainer />
                            <div
                                onClick={this.submitImg}
                                className={`fuc-style-submit-btn ${submitClass[submitState]}`}
                            >
                                {submitTxt || "提交绘图"}
                            </div>
                        </div>
                        <AdjustmentContainer tab={tab}>
                            <Collapse
                                className="chart-adjust-collapse-style"
                                expandIcon={({ isActive }) => (
                                    <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                                )}
                                onChange={key => this.collapseChange(key)}
                                activeKey={activeKey}
                            >
                                <Panel
                                    className="header-new-location-set"
                                    key="specSet"
                                    forceRender={true}
                                    header={
                                        <TooltipComponent content="丰度数据" status={updateState} />
                                    }
                                    // disabled={storageFn("token") && updateState ? false : true}
                                    style={{
                                        paddingTop: 0
                                    }}
                                >
                                    <SelectNode
                                        type="specSelect"
                                        relationList={specSelect}
                                        clickChange={this.clickChange}
                                        labelName="关联节点"
                                        tooltipStatus={true}
                                        title="至少保留一个节点绘图"
                                    />

                                    <SelectComponent
                                        labelName="距离算法"
                                        value={spec_dist_method}
                                        selectArr={specdistmethodArr}
                                        selectChange={value =>
                                            this.selectChange(value, "spec_dist_method")
                                        }
                                        selectStyle={{
                                            marginLeft: 15,
                                            width: 210,
                                        }}
                                        selectBox={{
                                            paddingLeft: 5,
                                        }}
                                        labelNameStyle={{
                                            marginRight: 30,
                                        }}
                                    />
                                </Panel>
                                <Panel
                                    className="header-new-location-set"
                                    key="evnSet"
                                    forceRender={true}
                                    header={
                                        <TooltipComponent content="因子数据" status={updateState} />
                                    }
                                    // disabled={storageFn("token") && updateState ? false : true}
                                    style={{
                                        paddingTop: 0
                                    }}
                                >
                                    <RadioWordwrap
                                        value={showText[env_scale]}
                                        labelName="标准化"
                                        radioArr={envscaleArr}
                                        radioStyle={{
                                            paddingLeft: 5,
                                            marginTop: 5,
                                            marginBottom: 25
                                        }}
                                        labelNameStyle={{
                                            display: "block",
                                            width: 86,
                                            marginRight: 20
                                        }}
                                        radioChange={value =>
                                            this.selectChange(value, "env_scale")
                                        }
                                    />
                                    <SelectComponent
                                        labelName="距离算法"
                                        value={env_dist_method}
                                        selectArr={specdistmethodArr}
                                        selectChange={value =>
                                            this.selectChange(value, "env_dist_method")
                                        }
                                        selectStyle={{
                                            marginLeft: 15,
                                            width: 210,
                                        }}
                                        selectBox={{
                                            paddingLeft: 5,
                                            marginBottom: 25,
                                        }}
                                        labelNameStyle={{
                                            marginRight: 30,
                                        }}
                                    />
                                    <SelectComponent
                                        labelName="相关性算法"
                                        value={correlate_method}
                                        selectArr={correlatemethoddArr}
                                        selectChange={value =>
                                            this.selectChange(value, "correlate_method")
                                        }
                                        selectStyle={{
                                            marginLeft: 15,
                                            width: 210,
                                        }}
                                        selectBox={{
                                            paddingLeft: 5,
                                        }}
                                        labelNameStyle={{
                                            marginRight: 16,
                                        }}
                                    />
                                </Panel>
                                <Panel
                                    className="header-new-location-set netheat-subtitle-set"
                                    key="heatSet"
                                    forceRender={true}
                                    header={
                                        <TooltipComponent content="热图设置" status={updateState} />
                                    }
                                    // disabled={storageFn("token") && updateState ? false : true}
                                    style={{
                                        paddingTop: 0
                                    }}
                                >
                                    <Collapse
                                        expandIcon={({ isActive }) => (
                                            <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                                        )}
                                        onChange={key => this.collapseChange(key)}
                                        bordered={false}
                                        className="netheat-subtitle-set2"
                                        defaultActiveKey={['1']}
                                        activeKey={activeKey}
                                    >
                                        <Panel
                                            forceRender={true}
                                            className="net-subtitle-set"
                                            header={
                                                <TooltipComponent content="图表设置" status={updateState} />
                                            }
                                            key="1"
                                        >
                                            <SelectIconColumnStyle
                                                value={heatmap_color}
                                                labelName="热图颜色"
                                                colorsArr={netheatColorarrs}
                                                selectChartChange={value =>
                                                    this.selectChange(value, "heatmap_color")
                                                }
                                                selectBoxStyle={{
                                                    marginTop: 0,
                                                    paddingLeft: 35
                                                }}
                                                selectStyle={{
                                                    width: 210,
                                                    marginLeft: 16
                                                }}
                                                labelNameStyle={{
                                                    marginRight: 30
                                                }}
                                            />
                                            <CustomColorComponent
                                                colorBg={heatmap_grid_color}
                                                labelName="边框颜色"
                                                colorClass="chartSet-heatmap-border-color"
                                                customColorStyle={{
                                                    marginTop: 25,
                                                    paddingLeft: 35,
                                                    marginBottom: 25
                                                }}
                                                labelNameStyle={{
                                                    display: "block",
                                                    width: 86,
                                                    marginRight: 0
                                                }}
                                                customTemplatStyle={{
                                                    width: 210,
                                                    marginLeft: 16,
                                                    background: "#fff"
                                                }}
                                            />
                                            <MultiCheckedIconOtherComponent
                                                labelName="热图位置"
                                                iconArr={heatmapArr}
                                                checkedValue={heatmap_location}
                                                labelNameStyle={{
                                                    display: "block",
                                                    width: 86,
                                                    minWidth: 86,
                                                    marginRight: 15
                                                }}
                                                iconStyle={{
                                                    fontSize: 30
                                                }}
                                                iconContainerStyle={{
                                                    marginBottom: 20,
                                                    marginRight: 30
                                                }}
                                                multiCheckedIconStyle={{
                                                    paddingLeft: 35,
                                                    marginTop: 25,
                                                    marginBottom: 0,
                                                    alignItems: "center"
                                                }}
                                                multiChange={(value, index) =>
                                                    this.selectChange(value, "heatmap_location")
                                                }
                                            />
                                            <RadioWordwrap
                                                value={showText[heatmap_coloronly]}
                                                labelName="相关性表示"
                                                radioArr={heatmapcoloronlyArr}
                                                radioStyle={{
                                                    paddingLeft: 35,
                                                    marginTop: 5,
                                                    marginBottom: 25
                                                }}
                                                labelNameStyle={{
                                                    display: "block",
                                                    width: 86,
                                                    marginRight: 20
                                                }}
                                                radioChange={value =>
                                                    this.selectChange(value, "heatmap_coloronly")
                                                }
                                            />
                                        </Panel>
                                        <Panel
                                            forceRender={true}
                                            className="net-subtitle-set"
                                            header={
                                                <TooltipComponent content="显著性标签设置" status={updateState} />
                                            }
                                            key="2"
                                        >
                                            <RadioWordwrap
                                                value={show_sig_thres}
                                                labelName="标签类型"
                                                radioArr={showsigthresArr}
                                                radioStyle={{
                                                    paddingLeft: 35,
                                                    marginTop: 5,
                                                    marginBottom: 25
                                                }}
                                                labelNameStyle={{
                                                    display: "block",
                                                    width: 86,
                                                    marginRight: 20
                                                }}
                                                radioChange={value =>
                                                    this.selectChange(value, "show_sig_thres")
                                                }
                                            />
                                            <InputAddonComponent
                                                labelName="标签大小"
                                                value={sig_thres_size}
                                                inputAddonStyle={{
                                                    paddingLeft: 35,
                                                    marginTop: 25,
                                                    marginBottom: 25
                                                }}
                                                inputStyle={{
                                                    width: 210,
                                                    marginLeft: 20
                                                }}
                                                labelNameStyle={{
                                                    display: "block",
                                                    width: 86
                                                }}
                                                placeholder="取值范围[1-10]，默认值5"
                                                onChange={e =>
                                                    this.inputChange(e.target.value, "sig_thres_size")
                                                }
                                                onBlur={e =>
                                                    this.blurChange(e.target.value, "sig_thres_size")
                                                }
                                            />
                                            <CustomColorComponent
                                                colorBg={sig_thres_color}
                                                labelName="标签颜色"
                                                colorClass="heatSet-nethtat-label-color"
                                                customColorStyle={{
                                                    marginTop: 25,
                                                    paddingLeft: 35,
                                                    marginBottom: 25
                                                }}
                                                labelNameStyle={{
                                                    display: "block",
                                                    width: 86,
                                                    marginRight: 0
                                                }}
                                                customTemplatStyle={{
                                                    width: 210,
                                                    marginLeft: 16,
                                                    background: "#fff"
                                                }}
                                            />
                                        </Panel>
                                        <Panel
                                            forceRender={true}
                                            className="net-subtitle-set"
                                            header={
                                                <TooltipComponent content="行列标签设置" status={updateState} />
                                            }
                                            key="3"
                                        >
                                            <SingleCheckbox
                                                labelName="标签"
                                                checkedName="显示"
                                                checked={showText[show_axis_label]}
                                                labelNameStyle={{
                                                    marginRight: 55,
                                                    paddingLeft: 35
                                                }}
                                                singleBoxStyle={{
                                                    marginTop: 10,
                                                    marginBottom: 25
                                                }}
                                                checkedChange={e =>
                                                    this.selectChange(e.target.checked, "show_axis_label")
                                                }
                                            />
                                            <div className={`${showText[show_axis_label] ? "" : " hide"}`}>

                                                <CustomColorComponent
                                                    colorBg={axis_label_color}
                                                    labelName="标签颜色"
                                                    colorClass="netheatSet-label-color"
                                                    customColorStyle={{
                                                        marginTop: 25,
                                                        paddingLeft: 5,
                                                        marginBottom: 25
                                                    }}
                                                    labelNameStyle={{
                                                        display: "block",
                                                        width: 99,
                                                        marginRight: 35,
                                                        paddingLeft: 35
                                                    }}
                                                    customTemplatStyle={{
                                                        width: 210,
                                                        background: "#fff"
                                                    }}
                                                />
                                                <InputAddonComponent
                                                    labelName="标签字号"
                                                    value={axis_label_size}
                                                    inputAddonStyle={{
                                                        paddingLeft: 40,
                                                        marginTop: 25,
                                                        marginBottom: 25
                                                    }}
                                                    inputStyle={{
                                                        width: 210,
                                                        marginLeft: 10
                                                    }}
                                                    labelNameStyle={{
                                                        display: "block",
                                                        width: 86,
                                                        marginRight: 3
                                                    }}
                                                    placeholder="取值范围[5-40]，默认值20"
                                                    onChange={e =>
                                                        this.inputChange(e.target.value, "axis_label_size")
                                                    }
                                                    onBlur={e =>
                                                        this.blurChange(e.target.value, "axis_label_size")
                                                    }
                                                />
                                            </div>
                                        </Panel>
                                        <Panel
                                            forceRender={true}
                                            className="net-subtitle-set"
                                            header={
                                                <TooltipComponent content="对角线标签设置" status={updateState} />
                                            }
                                            key="4"
                                        >
                                            <SingleCheckbox
                                                labelName="对角线标签"
                                                checkedName="显示"
                                                checked={showText[show_diag_label]}
                                                labelNameStyle={{
                                                    marginRight: 25,
                                                    paddingLeft: 35,
                                                    width: 110
                                                }}
                                                singleBoxStyle={{
                                                    marginTop: 0,
                                                    marginBottom: 25,
                                                }}
                                                checkedChange={e =>
                                                    this.selectChange(e.target.checked, "show_diag_label")
                                                }
                                            />
                                            <div className={`${showText[show_diag_label] ? "" : " hide"}`}>

                                                <CustomColorComponent
                                                    colorBg={diag_label_color}
                                                    labelName="标签颜色"
                                                    colorClass="netheatSet-diaglabel-color"
                                                    customColorStyle={{
                                                        marginTop: 25,
                                                        paddingLeft: 5,
                                                        marginBottom: 25
                                                    }}
                                                    labelNameStyle={{
                                                        display: "block",
                                                        width: 99,
                                                        marginRight: 35,
                                                        paddingLeft: 35
                                                    }}
                                                    customTemplatStyle={{
                                                        width: 210,
                                                        background: "#fff"
                                                    }}
                                                />
                                                <InputAddonComponent
                                                    labelName="标签字号"
                                                    value={diag_label_size}
                                                    inputAddonStyle={{
                                                        paddingLeft: 40,
                                                        marginTop: 25,
                                                        marginBottom: 25
                                                    }}
                                                    inputStyle={{
                                                        width: 210,
                                                        marginLeft: 10
                                                    }}
                                                    labelNameStyle={{
                                                        display: "block",
                                                        width: 86,
                                                        marginRight: 3
                                                    }}
                                                    placeholder="取值范围[5-40]，默认值20"
                                                    onChange={e =>
                                                        this.inputChange(e.target.value, "diag_label_size")
                                                    }
                                                    onBlur={e =>
                                                        this.blurChange(e.target.value, "diag_label_size")
                                                    }
                                                />
                                                <InputAddonComponent
                                                    labelName="旋转角度"
                                                    value={diag_label_angle}
                                                    inputAddonStyle={{
                                                        paddingLeft: 40,
                                                        marginTop: 25,
                                                        marginBottom: 25
                                                    }}
                                                    inputStyle={{
                                                        width: 210,
                                                        marginLeft: 10
                                                    }}
                                                    labelNameStyle={{
                                                        display: "block",
                                                        width: 86,
                                                        marginRight: 3
                                                    }}
                                                    placeholder="取值范围[-90-90]，默认值0"
                                                    onChange={e =>
                                                        this.inputChange(e.target.value, "diag_label_angle")
                                                    }
                                                    onBlur={e =>
                                                        this.blurChange(e.target.value, "diag_label_angle")
                                                    }
                                                />
                                            </div>
                                        </Panel>
                                    </Collapse>

                                </Panel>
                                <Panel
                                    className="header-new-location-set"
                                    key="neheatmapSet"
                                    forceRender={true}
                                    header={
                                        <TooltipComponent content="网络图设置" status={updateState} />
                                    }
                                    // disabled={storageFn("token") && updateState ? false : true}
                                    style={{
                                        paddingTop: 0
                                    }}
                                >
                                    <SelectIconColumnStyle
                                        value={link_color}
                                        labelName="网络图颜色"
                                        colorsArr={linkcolorColorarrs}
                                        selectChartChange={value =>
                                            this.selectChange(value, "link_color")
                                        }
                                        selectBoxStyle={{
                                            marginTop: 0,
                                            paddingLeft: 5,
                                            marginBottom: 24
                                        }}
                                        selectStyle={{
                                            width: 210,
                                            marginLeft: 16
                                        }}
                                        labelNameStyle={{
                                            marginRight: 15
                                        }}
                                    />
                                    <div className="netheat-self-title">线条粗细</div>
                                    <InputAddonComponent
                                        labelName="最小值"
                                        value={link_size_min}
                                        inputAddonStyle={{
                                            paddingLeft: 5,
                                            marginTop: 25,
                                            marginBottom: 25
                                        }}
                                        inputStyle={{
                                            width: 210,
                                            marginLeft: 10
                                        }}
                                        labelNameStyle={{
                                            display: "block",
                                            width: 86,
                                            marginRight: 5
                                        }}
                                        placeholder="取值范围[0.5-10]，默认值0.5"
                                        onChange={e =>
                                            this.inputChange(e.target.value, "link_size_min")
                                        }
                                        onBlur={e =>
                                            this.blurChange(e.target.value, "link_size_min")
                                        }
                                    />
                                    <InputAddonComponent
                                        labelName="最大值"
                                        value={link_size_max}
                                        inputAddonStyle={{
                                            paddingLeft: 5,
                                            marginTop: 25,
                                            marginBottom: 25
                                        }}
                                        inputStyle={{
                                            width: 210,
                                            marginLeft: 10
                                        }}
                                        labelNameStyle={{
                                            display: "block",
                                            width: 86,
                                            marginRight: 5
                                        }}
                                        placeholder="取值范围[0.5-10]，默认值5"
                                        onChange={e =>
                                            this.inputChange(e.target.value, "link_size_max")
                                        }
                                        onBlur={e =>
                                            this.blurChange(e.target.value, "link_size_max")
                                        }
                                    />
                                    <div className="netheat-self-title">节点标签设置</div>
                                    <SingleCheckbox
                                        labelName="节点标签"
                                        checkedName="显示"
                                        checked={showText[show_link_label]}
                                        labelNameStyle={{
                                            marginRight: 20,
                                        }}
                                        singleBoxStyle={{
                                            marginTop: 20,
                                            marginBottom: 25,
                                        }}
                                        checkedChange={e =>
                                            this.selectChange(e.target.checked, "show_link_label")
                                        }
                                    />
                                    <div className={`${showText[show_link_label] ? "" : " hide"}`}>
                                        <CustomColorComponent
                                            colorBg={link_label_color}
                                            labelName="标签颜色"
                                            colorClass="netheatSet-linklabel-color"
                                            customColorStyle={{
                                                marginTop: 25,
                                                marginBottom: 25,
                                                paddingLeft: 5
                                            }}
                                            labelNameStyle={{
                                                display: "block",
                                                width: 99,
                                                marginRight: 3,
                                            }}
                                            customTemplatStyle={{
                                                width: 210,
                                                background: "#fff"
                                            }}
                                        />
                                        <InputAddonComponent
                                            labelName="标签字号"
                                            value={link_label_size}
                                            inputAddonStyle={{
                                                paddingLeft: 5,
                                                marginTop: 25,
                                                marginBottom: 25
                                            }}
                                            inputStyle={{
                                                width: 210,
                                                marginLeft: 10
                                            }}
                                            labelNameStyle={{
                                                display: "block",
                                                width: 86,
                                                marginRight: 5
                                            }}
                                            placeholder="取值范围[5-40]，默认值20"
                                            onChange={e =>
                                                this.inputChange(e.target.value, "link_label_size")
                                            }
                                            onBlur={e =>
                                                this.blurChange(e.target.value, "link_label_size")
                                            }
                                        />
                                    </div>
                                </Panel>
                                <Panel
                                    className="header-new-location-set"
                                    key="netlegendSet"
                                    forceRender={true}
                                    header={
                                        <TooltipComponent content="图例设置" status={updateState} />
                                    }
                                    // disabled={storageFn("token") && updateState ? false : true}
                                    style={{
                                        paddingTop: 0
                                    }}
                                >
                                    <SingleCheckbox
                                        labelName="图例"
                                        checkedName="显示"
                                        checked={showText[show_legend]}
                                        labelNameStyle={{
                                            marginRight: 20,
                                        }}
                                        singleBoxStyle={{
                                            marginTop: 5,
                                            marginBottom: 25,
                                        }}
                                        checkedChange={e =>
                                            this.selectChange(e.target.checked, "show_legend")
                                        }
                                    />
                                    <div className={`${showText[show_legend] ? "" : " hide"}`}>
                                        <SelectComponent
                                            labelName="图例位置"
                                            value={legend_position}
                                            selectArr={legendpositionArr}
                                            selectChange={value =>
                                                this.selectChange(value, "legend_position")
                                            }
                                            selectStyle={{
                                                marginLeft: 15,
                                                width: 210,
                                            }}
                                            selectBox={{
                                                paddingLeft: 5,
                                                marginBottom: 20
                                            }}
                                            labelNameStyle={{
                                                marginRight: 30,
                                            }}
                                        />
                                        <div className="netheat-self-title">图例标题</div>
                                        <InputAddonComponent
                                            labelName="热图相关性"
                                            value={cor_legend_title}
                                            inputAddonStyle={{
                                                paddingLeft: 5,
                                                marginTop: 25,
                                                marginBottom: 25
                                            }}
                                            inputStyle={{
                                                width: 210,
                                                marginLeft: 15
                                            }}
                                            labelNameStyle={{
                                                display: "block",
                                                width: 86
                                            }}
                                            placeholder="请输入热图图例名称"
                                            onChange={e =>
                                                this.inputChange(e.target.value, "cor_legend_title")
                                            }
                                        />
                                        <InputAddonComponent
                                            labelName="网络图相关性"
                                            value={r_legend_title}
                                            inputAddonStyle={{
                                                paddingLeft: 5,
                                                marginTop: 25,
                                                marginBottom: 25
                                            }}
                                            inputStyle={{
                                                width: 210,
                                                marginLeft: 15
                                            }}
                                            labelNameStyle={{
                                                display: "block",
                                                width: 86
                                            }}
                                            placeholder="请输入相关性图例名称"
                                            onChange={e =>
                                                this.inputChange(e.target.value, "r_legend_title")
                                            }
                                        />
                                        <InputAddonComponent
                                            labelName="网络图显著性"
                                            value={p_legend_title}
                                            inputAddonStyle={{
                                                paddingLeft: 5,
                                                marginTop: 25,
                                                marginBottom: 25
                                            }}
                                            inputStyle={{
                                                width: 210,
                                                marginLeft: 15
                                            }}
                                            labelNameStyle={{
                                                display: "block",
                                                width: 86
                                            }}
                                            placeholder="请输入显著性图例名称"
                                            onChange={e =>
                                                this.inputChange(e.target.value, "p_legend_title")
                                            }
                                        />
                                    </div>
                                </Panel>
                            </Collapse>
                        </AdjustmentContainer>
                        {tab === 1 && (
                            <UpdateComponent
                                updateImg={this.updateFn}
                                updateState={updateState}
                                updateTxt={updateTxt}
                            />
                        )}
                    </div>
                </div>
                <RelationModal
                    modalType="relationVisible"
                    visible={relationVisible}
                    type="specSelectList"
                    labelName="节点名称"
                    placeholder="请输入节点名称"
                    toolName="节点名称不允许重复"
                    tooltipStatus={true}
                    secondLabelName="丰度数据"
                    specSelect={specSelect}
                    specSelectList={specSelectList}
                    clickChange={this.clickChange}
                    toolNameStyle={{
                        marginLeft: 98,
                        fontSize: 12,
                        color: 'red',
                        marginTop: 8,
                        marginBottom: 8
                    }}
                    labelNameStyle={{
                        marginRight: 20,
                    }}
                    inputStyle={{
                        width: 270
                    }}

                ></RelationModal>
            </div>
        )
    }

}


