import React, { Component } from "react";
import { Collapse, Icon, message, Spin, Select } from "antd";
import Zmage from "react-zmage";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { IconFont } from "../common/IconFontComponent";

import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
    handleFetchGet,
    handleFetchPut,
    handleFetchPostJson
} from "../../request/request";
import { storageFn, columnsData, fontSizeStaticArr } from "../../utils/utils";
import {
    TableModal,
    CloudTitleComponent,
    TooltipComponent,
    SwitchComponnet,
    CustomColorComponent,
    LineStyleComponent,
    NodeSizeInput,
    SelectComponent,
    PureFileUploadComponent,
    TableSubmitComponent
} from "../common/plotCommon/PlotComponent";

import {
    RadioWordwrap,
    InputAddonComponent,
    SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";

import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";

import cloudApi from "../../fetch/newCloudPlot";
import fetch from "../../fetch/fetch";

import $ from "jquery";
import { containStroke } from "echarts-gl";

const { Panel } = Collapse;

let timer = null;

const imageArr = [
    { img: "straigh_line", value: "0" },
    { img: "short_straight_line", value: "10 10" },
    { img: "point", value: "2 2" },
    { img: "dash_dot", value: "10 10 2 2" },
    { img: "long_dash", value: "2 10 2 2" }
];
const lineShapeArr = [];
imageArr.forEach(item => {
    let obj = {};
    obj.name = (
        <img src={require(`../../image/${item.img}.png`)} style={{ width: 180 }} />
    );
    obj.value = item.value;
    lineShapeArr.push(obj);
});

export default class CirHeatmap extends Component {
    state = {
        tab: 0,
        error: "",
        updateState: 0,
        loading: false,
        project_id: "",
        submitState: 0,
        sample_path: "",
        cloudFile: false,
        plot_file_path: "",
        tableVisible: false,
        uploadState: false,
        isFontweight: false,
        submitTxt: "提交绘图",
        updateTxt: "更新绘图",

        columns: [],
        dataSource: [],
        plotImg: "",
        downloadUrl: {},
        submitStatus: true,
    };

    componentDidMount() {
        const { state } = this.props.location;
        if (state && state.project_id) {
            console.log(111);
            this.sampleFn("preview");
            this.resultPreview(state.project_id);
            this.setState({
                project_id: state.project_id
            });
        } else if (sessionStorage.getItem("CirHeatmap")) {
            this.setState({
                loading: false,
                ...JSON.parse(sessionStorage.getItem("CirHeatmap"))
            });
        } else {
            this.sampleFn("default");
        }
        this.collapseChange(["1"]);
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
                    this.cloudFileFn(this.props.args.path);
                }
            );
        }
    }

    componentWillUnmount() {
        clearTimeout(timer);
        sessionStorage.removeItem("CirHeatmap");
    }

    // 右侧图表数据、图表调整
    tabFn = index => {
        this.setState({
            tab: index
        });
    };

    // 图表展开折叠
    collapseChange = key => {
        if (key.includes("1")) {
            this.setState({}, () => {
                this.bindColpickMethods("#chartSet-map-chr-color", "1", "chr_color");
            });
        }
        if (key.includes("2")) {
            this.setState({}, () => {
                this.bindColpickMethods(
                    "#themeSet-title-color",
                    "themeSet",
                    "title_color"
                );
            });
        }
        if (key.includes("xAxisSet")) {
            this.setState({}, () => {
                this.bindColpickMethods(
                    "#xAxisSet-title-color",
                    "xAxisSet",
                    "x_title_color"
                );
            });
        }
        if (key.includes("yAxisSet")) {
            this.setState({}, () => {
                this.bindColpickMethods(
                    "#yAxisSet-title-color",
                    "yAxisSet",
                    "y_title_color"
                );
            });
        }
    };

    bindColpickMethods = (type, obj_name, name) => {
        const obj = this.state;
        console.log($(type).colpick);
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
        handleFetchGet(cloudApi.CirHeatmap)
            .then(({ data }) => {
                if (data.code === 2000) {
                    let obj = {};
                    if (type === "default") {
                        const tableObj = columnsData(data.data);
                        obj = {
                            downloadUrl: {
                                ...data.sample_data
                            },
                            columns: tableObj.columns,
                            dataSource: tableObj.data,
                            plot_file_path: data.data.data_path,
                            plotImg:
                                data.sample_data.png.preview + "?random=" + new Date().getTime()
                        };
                    }
                    obj.submitState = 0;
                    obj.sample_path = data.data.data_path;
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

    // 结果预览
    resultPreview = id => {
        handleFetchGet(`${cloudApi.CirHeatmap}/${id}`)
            .then(({ data }) => {
                if (data.code === 2000) {
                    const dataObj = columnsData(data.data_file);
                    this.setState(
                        {
                            tab: 1,
                            project_id: id,
                            updateState: 2,
                            submitState: 2,
                            downloadUrl: {
                                ...data.plot_data
                            },
                            ...data.param_data,
                            columns: dataObj.columns,
                            dataSource: dataObj.data,
                            plot_file_path: data.data_file.path,
                            plotImg:
                                data.plot_data.png.preview + "?random=" + new Date().getTime()
                        },
                        () => {
                            sessionStorage.setItem("CirHeatmap", JSON.stringify(this.state));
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
        const { loading, plot_data, group_show, submitState, plot_file_path } =
            this.state;
        if (!storageFn("token")) {
            this.props.args.showPopup(1);
            return;
        } else if (submitState || loading) {
            return;
        } else if (!plot_file_path) {
            message.warning("请上传数据文件！");
            return;
        }

        this.setState({
            loading: true,
            submitState: 1,
            submitTxt: "绘图中..."
        });
        handleFetchPostJson(cloudApi.CirHeatmap, {
            data_file: plot_file_path,
            plot_param: {
                ...this.saveArg()
            }
        })
            .then(({ data }) => {
                let obj = {};
                if (data.code === 2000) {
                    history.replace(location.pathname);
                    obj = {
                        tab: 1,
                        updateState: 2,
                        downloadUrl: {
                            ...data.plot_data
                        },
                        groupShow: group_show,
                        project_id: data.project_id,
                        plotImg:
                            data.plot_data.png.preview + "?random=" + new Date().getTime(),
                        submitStatus:
                            plot_data.length && plot_data[0].length !== 2 ? true : false
                    };
                    message.success("绘图成功！");
                } else {
                    message.error(data.message);
                }
                this.setState(
                    {
                        ...obj,
                        loading: false,
                        submitTxt: "提交绘图",
                        submitState: data.code === 2000 ? 2 : 0
                    },
                    () => {
                        if (data.code === 2000) {
                            sessionStorage.setItem("CirHeatmap", JSON.stringify(this.state));
                        }
                    }
                );
            })
            .catch(err => {
                message.error("提交失败！");
                this.setState({
                    submitState: 0,
                    loading: false
                });
            });
    };

    // 更新
    updateFn = () => {
        const { project_id, loading } = this.state;
        if (!project_id || loading) return;
        let params = this.saveArg();
        this.setState({
            loading: true,
            updateState: 1,
            updateTxt: "更新中..."
        });
        handleFetchPut(cloudApi.CirHeatmap, {
            project_id: project_id,
            plot_param: params
        })
            .then(({ data }) => {
                if (data.code === 2000) {
                    history.replace(location.pathname);
                    this.setState({
                        downloadUrl: {
                            ...data.plot_data
                        },
                        plotImg:
                            data.plot_data.png.preview + "?random=" + new Date().getTime()
                    });
                    message.success("更新成功！");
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
                            sessionStorage.setItem("CirHeatmap", JSON.stringify(this.state));
                        }
                    }
                );
            })
            .catch(err => {
                this.setState({
                    loading: false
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
    onChange = e => {
        console.log("radio checked", e.target.value);
        this.setState({
            value: e.target.value
        });
    };

    // 选择类
    selectChange = (value, name, type) => {
        // if (name === "x_bins") {
        //     if (!xRe.test(value)) return;
        // }
        this.setState({
            [name]: name === "ci" ? JSON.parse(value) : value
        });
    };

    inputChange = (value, name) => {
        // if (name === "s") {
        //     if (!sRe.test(value)) return;
        // } else if (name === "linewidth") {
        //     if (!lRe.test(value)) return;
        // } else if (name === "alpha") {
        //     if (!opacityRe.test(value)) return;
        // }
        this.setState({
            [name]: value
        });
    };

    inputBlur = (value, type) => {
        if (!this.state[type]) {
            this.setState({
                [type]: blurObj[type]
            });
        }
    };
    // 保存参数
    saveArg = () => {
        const {
            tab,
            loading,
            uploadState,
            sample_path,
            isFontweight,
            plot_file_path,
            plotImg,
            groupShow,
            submitStatus,         
            error,
            submitState,
            columns,
            submitTxt,
            dataSource,
            ...other
        } = this.state;
    };


    render() {
        const {
            tab,
            loading,
            uploadState,
            sample_path,
            isFontweight,
            plot_file_path,
            plotImg,
            groupShow,
            submitStatus,         
            error,
            submitState,
            columns,
            submitTxt,
            dataSource,
           
        } = this.state;

        return (
            <div className="plot">
                <div className="plot-content">
                    <div
                        className="plot-content-item1"
                        style={{
                            paddingBottom: 0
                        }}
                    >
                        {/* 绘图标题 */}
                        <CloudTitleComponent
                            helpBool={true}
                            title="环形热图"
                            helpTitle="查看帮助"
                            downloadState={true}
                            downloadButton={this.downloadButton}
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
                                            width: submitStatus ? (groupShow ? "80%" : "65%") : "65%"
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
                        <PureFileUploadComponent
                            tab={tab}
                            error={error}
                            fileTab={this.fileTab}
                            uploadState={uploadState}
                            sample_path={sample_path}
                            isFontweight={isFontweight}
                            plot_file_path={plot_file_path}
                            uploadCallback={this.localUpload}
                        />
                        {/* 表格数据 */}
                        <TableSubmitComponent
                            tab={tab}
                            columns={columns}
                            textareaHide={true}
                            tooltipVisible={true}
                            submitTxt={submitTxt}
                            dataSource={dataSource}
                            dataSourceTitle="数据预览"
                            submitImg={this.submitImg}
                            submitState={submitState}
                            onCancelBtn={false}
                            tooltipStyle={{
                                marginBottom: 10
                            }}
                            tableBoxStyle={{
                                marginTop: 0
                            }}
                            tooltipTxt="下框仅展示部分上传数据"
                        />
                        {/* 图表调整 */}
                        <AdjustmentContainer tab={tab}>
                            <Collapse
                                className="chart-adjust-collapse-style"
                                expandIcon={({ isActive }) => (
                                    <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                                )}
                            >
                            </Collapse>
                        </AdjustmentContainer>
                    </div>
                </div>
            </div>
        );
    }
}
