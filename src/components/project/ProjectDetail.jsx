/*
 * @Author: wangyao
 * @Date: 2019-09-03 21:53:56
 * @Last Modified by: wangyao
 * @Last Modified time: 2020-06-23 09:05:44
 */

import React, { Component } from "react";
import { Breadcrumb, Table, message, Popconfirm, Upload } from "antd";
import BreadcrumbOwn from "../common/BreadcrumbOwn";
import PreviewInfo from "../common/PreviewInfo";
import { history } from "../../App";
import api from "../../fetch/fetch";
import manageApi from "../../fetch/manageApi";
import processApi from "../../fetch/processApi";
import {
  handleFetchGet,
  handleFetchPostJson,
  handleFetchPost
} from "../../request/request";
import {
  IconFont,
  IconFontSymbol
} from "../../components/common/IconFontComponent";
import { fileType, interacteRouter, forbidFile } from "../../utils/utils";
import "../../style/projectDetail";

// 面包屑内容
const breadcrumbType = {
  plot: ["项目概况", "云图汇", "项目详情"],
  analysis: ["项目概况", "云分析", "分析详情"],
  inner: ["项目概况", "云分析", "分析详情"],
  technique: ["项目概况", "云分析", "分析详情"]
};

// 绘图、云分析回退
const goObj = {
  plot: {
    goBack: {
      1: () => {
        history.push("/project/projectList/listCloud");
      }
    }
  },
  analysis: {
    goBack: {
      1: () => {
        history.push("/project/projectList/listAnalysis");
      }
    }
  },
  inner: {
    goBack: {
      1: () => {
        history.push("/project/projectList/listAnalysis");
      }
    }
  },
  technique: {
    goBack: {
      1: () => {
        history.push(
          `/project/projectManage/${
            sessionStorage.getItem("role") === "support"
              ? "technique"
              : "operate"
          }`
        );
      }
    }
  }
};
// 状态
const status = {
  successed: {
    txt: "完成",
    class: "",
    resultClass: "",
    result: "结果预览"
  },
  waiting: {
    txt: "待运行",
    class: " waiting",
    resultClass: "",
    result: "启动分析"
  },
  ongoing: {
    txt: "运行中",
    class: " ongoing",
    resultClass: " center-fail",
    result: "结果预览"
  },
  failed: {
    txt: "失败",
    class: " fail-color",
    resultClass: " center-fail",
    result: "结果预览"
  }
};

// 表格头
const columns = [
  {
    title: "文件名称",
    dataIndex: "fname"
  },
  {
    title: "文件大小",
    dataIndex: "fsize"
  },
  {
    title: "项目分析时间",
    dataIndex: "ftime"
  },
  {
    title: "创建者",
    dataIndex: "user"
  },
  {
    title: "操作",
    dataIndex: "download"
  }
];

// 技术内部项目上传路径
const uploadPathFn = params => {
  if (!params && typeof params === "string") return;
  let path, index, arr;
  if (params.substr(-1) === "/") {
    arr = params.split("/");
    path = arr.slice(0, arr.length - 2).join("/");
  } else {
    index = params.lastIndexOf("/");
    path = params.substr(0, index);
  }
  return path;
};

export default class ProjectDetail extends Component {
  state = {
    tab: 0, //tab切换'
    download: true, // 下载
    loading: false, //加载
    data: [], //表格数据
    argArr: [], //参数
    type: false, //调用接口类型
    fileType: "", //文件类型
    path: "", //文件路径
    preview: false, //预览
    previewPath: "", //预览路径
    uploadPath: "", // 上传路径
    uploadBool: false,
    breadcrumb: [
      {
        fname: "Home",
        path: ""
      }
    ],
    selectedRowKeys: [], // 选中keys
    sample_info_file: "",
    analysisColumns: [], // 云分析表格columns
    analysisData: [], // 云分析表格data
    project_state: "successed" // 绘图、云分析状态
  };

  componentDidMount() {
    this.setState({
      project_state: this.props.location.state.project_state
    });
    if (this.props.location.state.type === "plot") {
      this.projectFile();
      this.showplotparaFn();
    } else if (this.props.location.state.type === "analysis") {
      this.commonDatafile();
      this.getSampleinfo();
    } else if (this.props.location.state.type === "technique") {
      this.projectInfoTec();
      this.projectAnalysisFile();
    } else if (this.props.location.state.type === "inner") {
      this.commonDatafile();
      this.userInner();
    }
  }
  // 内部用户获取参数
  userInner = () => {
    handleFetchPost(manageApi.user_inner, {
      project_id: this.props.location.state.project_id
    })
      .then(res => {
        if (res.data.code === 2000 && res.data.para_info) {
          let columns = [
            {
              title: "测序引物",
              dataIndex: "name"
            },
            {
              title: `${
                res.data.para_info.forward_primer
                  ? "正向：" + res.data.para_info.forward_primer
                  : ""
              }${
                res.data.para_info.forward_primer
                  ? "正向：" + res.data.para_info.reverse_primer
                  : ""
              }`,
              dataIndex: "detail"
            }
          ];
          let data = [
            {
              key: "1",
              name: "测序区域",
              detail: res.data.para_info.sequencing_region
            },
            {
              key: "2",
              name: "数据库",
              detail: res.data.para_info.database
            },
            {
              key: "3",
              name: "主要方法",
              detail: (
                <div>
                  <div>{res.data.para_info.primary_methods.methods}</div>
                  {/* <div>
                    {res.data.para_info.primary_methods.methods === "dada2"
                      ? `最大预期错误碱基数：正向 ${
                          res.data.para_info.primary_methods.maxerrorbase
                            ? res.data.para_info.primary_methods.maxerrorbase.split(
                                "."
                              )[0]
                            : "--"
                        } 
                       反向 ${
                         res.data.para_info.primary_methods.maxerrorbase
                           ? res.data.para_info.primary_methods.maxerrorbase.split(
                               "."
                             )[1]
                           : "--"
                       }`
                      : `序列相似性阈值 ${
                          res.data.para_info.primary_methods.maxerrorbase
                            ? res.data.para_info.primary_methods.maxerrorbase
                            : "--"
                        }`}
                  </div> */}
                  {/* <div>
                    嵌合体子序列与父母序列比例阈值{" "}
                    {res.data.para_info.primary_methods.ratio
                      ? res.data.para_info.primary_methods.ratio
                      : "--"}
                  </div>
                  <div>
                    去除singleton
                    {res.data.para_info.primary_methods.rmsingleton
                      ? res.data.para_info.primary_methods.rmsingleton === "1"
                        ? " 是"
                        : " 否"
                      : "--"}
                  </div> */}
                </div>
              )
            },
            {
              key: "4",
              name: "流程版本",
              detail: res.data.para_info.app_version
            }
          ];
          this.setState({
            analysisData: data,
            analysisColumns: columns
          });
        }
      })
      .catch(err => {});
  };
  // 技术云分析参数
  projectInfoTec = () => {
    handleFetchPost(manageApi.project_info, {
      project_id: this.props.location.state.project_id
    })
      .then(res => {
        if (res.data.code === 2000 && res.data.para_info) {
          let columns = [
            {
              title: "测序引物",
              dataIndex: "name"
            },
            {
              title: `${
                res.data.para_info.forward_primer
                  ? "正向：" + res.data.para_info.forward_primer
                  : ""
              }${
                res.data.para_info.forward_primer
                  ? "正向：" + res.data.para_info.reverse_primer
                  : ""
              }`,
              dataIndex: "detail"
            }
          ];
          let data = [
            {
              key: "1",
              name: "测序区域",
              detail: res.data.para_info.sequencing_region
            },
            {
              key: "2",
              name: "合同号",
              detail: res.data.project_info.contract_id
            },
            {
              key: "3",
              name: "开题单号",
              detail: res.data.project_info.iproject_id
            },
            {
              key: "4",
              name: "数据库",
              detail: res.data.para_info.database
            },
            {
              key: "5",
              name: "主要方法",
              detail: (
                <div>
                  <div>{res.data.para_info.primary_methods.methods}</div>
                  <div>
                    {res.data.para_info.primary_methods.methods === "dada2"
                      ? `最大预期错误碱基数：正向 ${
                          res.data.para_info.primary_methods.maxerrorbase
                            ? res.data.para_info.primary_methods.maxerrorbase.split(
                                "."
                              )[0]
                            : "--"
                        } 
                       反向 ${
                         res.data.para_info.primary_methods.maxerrorbase
                           ? res.data.para_info.primary_methods.maxerrorbase.split(
                               "."
                             )[1]
                           : "--"
                       }`
                      : `序列相似性阈值 ${
                          res.data.para_info.primary_methods.maxerrorbase
                            ? res.data.para_info.primary_methods.maxerrorbase
                            : "--"
                        }`}
                  </div>
                  <div>
                    嵌合体子序列与父母序列比例阈值{" "}
                    {res.data.para_info.primary_methods.ratio
                      ? res.data.para_info.primary_methods.ratio
                      : "--"}
                  </div>
                  <div>
                    去除singleton
                    {res.data.para_info.primary_methods.rmsingleton
                      ? res.data.para_info.primary_methods.rmsingleton === "1"
                        ? " 是"
                        : " 否"
                      : " --"}
                  </div>
                </div>
              )
            },
            {
              key: "6",
              name: "流程版本",
              detail: res.data.para_info.app_version
                ? res.data.para_info.app_version
                : "--"
            }
          ];
          this.setState({
            analysisData: data,
            analysisColumns: columns
          });
        }
      })
      .catch(err => {});
  };
  // 获取云分析sample_info
  getSampleinfo = () => {
    handleFetchPostJson(api.get_sampleinfo, {
      project_id: this.props.location.state.project_id,
      data_source: this.props.location.state.dataSource
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            sample_info_file: res.data.sample_file_info
          });
          this.projectInfo(res.data.sample_file_info);
        }
      })
      .catch(err => {});
  };

  // 云分析参数
  projectInfo = info => {
    handleFetchPostJson(processApi.projectOverviewApi, {
      project_id: this.props.location.state.project_id,
      data_source: this.props.location.state.dataSource,
      sample_info_file: info
    })
      .then(res => {
        if (res.data.code === 2000) {
          let columns = [
            {
              title: "测序引物",
              dataIndex: "name"
            },
            {
              title: `${
                res.data.para_info.forward_primer
                  ? "正向：" + res.data.para_info.forward_primer
                  : ""
              }${
                res.data.para_info.forward_primer
                  ? "正向：" + res.data.para_info.reverse_primer
                  : ""
              }`,
              dataIndex: "detail"
            }
          ];
          let data = [
            {
              key: "1",
              name: "测序区域",
              detail: res.data.para_info.sequencing_region
            },
            {
              key: "2",
              name: "数据库",
              detail: res.data.para_info.database
            },
            {
              key: "3",
              name: "主要方法",
              detail: (
                <div>
                  <div>{res.data.para_info.primary_methods.methods}</div>
                  <div>
                    {res.data.para_info.primary_methods.methods === "dada2"
                      ? `最大预期错误碱基数：正向 ${
                          res.data.para_info.primary_methods.maxerrorbase.split(
                            "."
                          )[0]
                        } 
                       反向 ${
                         res.data.para_info.primary_methods.maxerrorbase.split(
                           "."
                         )[1]
                       }`
                      : `序列相似性阈值 ${res.data.para_info.primary_methods.maxerrorbase}`}
                  </div>
                  <div>
                    嵌合体子序列与父母序列比例阈值{" "}
                    {res.data.para_info.primary_methods.ratio}
                  </div>
                  <div>
                    去除singleton
                    {res.data.para_info.primary_methods.rmsingleton === "1"
                      ? " 是"
                      : " 否"}
                  </div>
                </div>
              )
            },
            {
              key: "4",
              name: "流程版本",
              detail: res.data.para_info.app_version
            }
          ];
          this.setState({
            analysisData: data,
            analysisColumns: columns
          });
        }
      })
      .catch(err => {});
  };
  // 处理文件夹最后一个反斜杠(不去掉下载会失败)
  deleteSprit = sprit => {
    if (sprit.charAt(sprit.length - 1) === "/") {
      return sprit.substr(0, sprit.length - 1);
    }
    return sprit;
  };

  //处理data数据
  dataFn = data => {
    let dataArr = [];
    data.forEach((val, index) => {
      dataArr.push({
        key: this.deleteSprit(val.path),
        fname: (
          <span type={`${val.type}`}>
            <span
              className={`file-style ${
                val.type === "directory"
                  ? "directory-icon"
                  : val.suffix
                  ? fileType[val.suffix]
                    ? fileType[val.suffix]
                    : "unknown-icon"
                  : "unknown-icon"
              }`}
            ></span>
            <span
              onClick={() => this.rowCell(val, index)}
              className={`${
                val.type === "directory" ? "file-txt" : "file-hover"
              }`}
            >
              {val.fname}
            </span>
          </span>
        ),
        fsize: val.fsize,
        ftime: val.ftime ? val.ftime : "--",
        user: val.user,
        type: val.type,
        download: (
          <span
            onClick={e => {
              if (val.type === "directory") return;
              this.downloadfileFn(e, [this.deleteSprit(val.path)]);
            }}
            className={`${val.type === "directory" ? "forbid" : "file-txt"}`}
          >
            下载
          </span>
        )
      });
    });
    this.setState({
      data: dataArr,
      loading: false,
      uploadBool: true,
      selectedRowKeys: []
      // uploadPath: data.length ? uploadPathFn(data[0].path) : ""
    });
  };

  // 获取绘图项目文件
  projectFile = () => {
    this.setState({
      loading: true
    });
    let { project_id } = this.props.location.state;
    handleFetchGet(api.project_file + "?project_id=" + project_id)
      .then(res => {
        if (res.data.code === 2000) {
          this.dataFn(res.data.result_list);
        } else {
          this.setState({
            loading: false
          });
        }
      })
      .catch(err => {});
  };
  // 获取技术云分析项目文件
  projectAnalysisFile = () => {
    this.setState({
      loading: true
    });
    let { project_id } = this.props.location.state;
    handleFetchPostJson(api.mdpro_datafile, {
      project_id: project_id
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.dataFn(res.data.result_list);
          // this.setState({
          //   uploadPath: res.data.data_path
          // });
        } else {
          this.setState({
            data: [],
            uploadBool: false,
            loading: false
          });
        }
      })
      .catch(err => {});
  };

  // 获取普通云分析项目文件
  commonDatafile = () => {
    this.setState({
      loading: true
    });
    let { project_id } = this.props.location.state;
    handleFetchPostJson(api.common_datafile, {
      project_id: project_id
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.dataFn(res.data.result_list);
        } else {
          this.setState({
            data: [],
            loading: false
          });
        }
      })
      .catch(err => {});
  };
  // 根据路径获取文件信息
  getFileinfo = () => {
    if (!this.state.fileType || this.state.fileType != "directory") return;
    this.setState({
      loading: true,
      type: true
    });
    let params = {
      file_path: this.state.path
    };
    handleFetchPostJson(api.get_fileinfo, params)
      .then(res => {
        if (res.data.code === 2000) {
          this.dataFn(res.data.result_list);
        } else {
          this.setState({
            data: [],
            loading: false
          });
        }
      })
      .catch(err => {});
  };

  // 删除项目文件
  delfileFn = () => {
    if (!this.state.selectedRowKeys.length) return;
    let params = {
      del_filepath_list: this.state.selectedRowKeys
    };
    handleFetchPostJson(api.delfile, params)
      .then(res => {
        if (res.data.code === 2000) {
          if (this.state.type) {
            this.getFileinfo();
          } else {
            if (this.props.location.state.type === "plot") {
              this.projectFile();
            } else {
              this.projectAnalysisFile();
            }
          }
        } else {
          message.error("项目删除失败！");
        }
      })
      .catch(err => {});
  };

  // 下载
  downloadfileFn = (e, fileList) => {
    if (
      !fileList &&
      (!this.state.download ||
        (this.state.download && !this.state.selectedRowKeys.length))
    ) {
      return;
    }

    this.setState({
      download: false
    });
    let params = {
      file_list: fileList ? fileList : this.state.selectedRowKeys
    };
    handleFetchPostJson(api.downloadfile, params)
      .then(res => {
        if (res.data.code === 2000) {
          location.href = res.data.file_path;
        } else {
          message.error("文件下载失败！");
        }
        this.setState({
          download: true
        });
      })
      .catch(err => {});
  };
  // 参数
  showplotparaFn = () => {
    let params = {
      project_id: this.props.location.state.project_id,
      plot_type: this.props.location.state.en_name
    };
    // if (this.props.location.state.en_name === "InteHeatMap") {
    //   handleFetchPostJson("plot/preview_iheatmap/", {
    //     project_id: this.props.location.state.project_id
    //   })
    //     .then(res => {
    //       if (res.data.code === 2000) {
    //         // console.log(res.data);
    //         // this.setState({
    //         //   argArr: res.data.dict_list
    //         // });
    //       }
    //     })
    //     .catch(err => {});
    // } else {
    handleFetchPostJson(api.showplotpara, params)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            argArr: res.data.dict_list
          });
        }
      })
      .catch(err => {});
    // }
  };

  //tab切换
  tabFn = tab => {
    this.setState({
      tab: tab
    });
  };

  // 面包屑
  breadcrumbFn = index => {
    // console.log(index);
    // console.log(this.state.path);
    if (
      this.state.breadcrumb.length == 1 ||
      this.state.breadcrumb.length - 1 == index ||
      this.state.loading
    ) {
      return;
    }

    let data = [...this.state.breadcrumb];
    data = data.slice(0, index + 1);
    this.setState(
      {
        breadcrumb: data,
        path: data[index].path,
        type: index ? true : false
      },
      () => {
        if (index) {
          this.getFileinfo();
        } else {
          if (this.props.location.state.type === "plot") {
            this.projectFile();
          } else {
            this.projectAnalysisFile();
          }
        }
      }
    );
  };

  // 单元格事件
  rowCell = (val, index) => {
    if (val.type !== "directory") {
      this.setState({
        preview: true,
        previewPath: val.path
      });
      return;
    }
    let data = [...this.state.breadcrumb];
    data.push({
      fname: val.fname,
      path: val.path
    });
    this.setState(
      {
        path: val.path,
        breadcrumb: data,
        fileType: val.type,
        uploadPath: val.path
      },
      () => {
        this.getFileinfo();
      }
    );
  };
  // 表格行事件
  rowFn = (e, record, index) => {
    // console.log(record);
    // console.log(index);
    let data = [...this.state.breadcrumb];
    data.push(record.key);
    this.setState(
      {
        path: record.key,
        breadcrumb: data,
        fileType: record.fname.props.type
      },
      () => {
        this.getFileinfo();
      }
    );
  };

  // 关闭预览弹框
  close = () => {
    this.setState({
      preview: false
    });
  };

  // 结果预览
  resultPreview = () => {
    let { en_name, type, project_id, dataSource } = this.props.location.state;
    if (
      this.state.project_state === "failed" ||
      this.state.project_state === "ongoing"
    ) {
      return;
    } else {
      if (type === "plot") {
        if (interacteRouter.indexOf(en_name) !== -1) {
          this.previewjsFn();
        } else {
          this.preveiwFn();
        }
      } else {
        if (this.state.project_state === "successed") {
          if (!this.state.sample_info_file) {
            message.error("暂无样本信息文件！");
            return;
          }
          history.push({
            pathname: "/analysisProcess/projectOverview",
            state: {
              project_id: project_id,
              sample_info_file: this.state.sample_info_file,
              data_source: dataSource,
              callbackParams: {
                ...this.props.location.state
              }
            }
          });
        } else {
          this.startFlow();
        }
      }
    }
  };

  // 技术结果预览、内部项目结果预览
  resultPreviewTec = () => {
    if (this.props.location.state.project_state !== "successed") return;
    history.push({
      pathname: "/analysisProcess/projectOverview",
      state: {
        type: this.props.location.state.type,
        project_id: this.props.location.state.project_id,
        callbackParams: {
          ...this.props.location.state
        }
      }
    });
  };

  // 启动云分析
  startFlow = () => {
    handleFetchPostJson(api.start_flow, {
      project_id: this.props.location.state.project_id
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            project_state: "ongoing"
          });
        } else {
          message.error("启动分析失败！");
        }
      })
      .catch(err => {});
  };

  //文件预览(调用脚本的)
  preveiwFn = () => {
    handleFetchPostJson(api.previewplot, {
      plot_type: this.props.location.state.en_name,
      project_id: this.props.location.state.project_id
    })
      .then(res => {
        if (res.data.code === 2000) {
          history.push({
            pathname: "/chart/" + this.props.location.state.en_name,
            state: {
              img: res.data.result_list[0].png_file_path,
              path: res.data.result_list[1].return_data_path,
              params: res.data.result_list[2].para_list
            }
          });
        } else {
          message.warning(res.data.message);
        }
      })
      .catch(err => {});
  };

  //文件预览js
  previewjsFn = () => {
    if (this.props.location.state.en_name == "InteHeatMap") {
      handleFetchPostJson("plot/preview_iheatmap/", {
        project_id: this.props.location.state.project_id
      }).then(res => {
        if (res.data.code === 2000) {
          let path = {
            data_file: res.data.data_file,
            group_file: res.data.group_file
          };
          history.push({
            pathname: "/chart/" + this.props.location.state.en_name,
            state: {
              project_id: this.props.location.state.project_id,
              path: path,
              param_data: res.data.param_data,
              plot_data: res.data.plot_data
            }
          });
        } else {
          message.warning(res.data.message);
        }
      });
    } else {
      handleFetchPostJson(api.preview_js, {
        plot_type: this.props.location.state.en_name,
        project_id: this.props.location.state.project_id
      }).then(res => {
        if (res.data.code === 2000) {
          history.push({
            pathname: "/chart/" + this.props.location.state.en_name,
            state: {
              project_id: this.props.location.state.project_id,
              path: res.data.result_list[0].return_data_path,
              params: res.data.result_list[1].para_list
            }
          });
        } else {
          message.warning(res.data.message);
        }
      });
    }
  };

  render() {
    let {
      analysisColumns,
      analysisData,
      uploadPath,
      data,
      uploadBool
    } = this.state;

    let { location } = this.props;
    // 监听checkbox变化
    const rowSelection = {
      onChange: (selectedRowKeys, selectedRows) => {
        // console.log(selectedRowKeys);
        // console.log(selectedRows);
        this.setState({
          selectedRowKeys: selectedRowKeys
        });
      },
      getCheckboxProps: record => ({
        disabled: record.type === "directory",
        type: record.type
      }),
      selectedRowKeys: this.state.selectedRowKeys
    };
    return (
      <div className="project-detail">
        {/* 文件预览组件 */}
        {this.state.preview ? (
          <PreviewInfo
            preview={{ path: this.state.previewPath, close: this.close }}
          />
        ) : (
          ""
        )}
        {/* title */}
        <div className="title">
          <BreadcrumbOwn
            breadcrumb={breadcrumbType[this.props.location.state.type]}
            goBack={goObj[this.props.location.state.type].goBack}
          />
        </div>
        {/* 项目详情img和id */}
        <div className="center">
          <div
            className={`center-item1 ${
              this.props.location.state.en_name
                ? this.props.location.state.en_name + " show"
                : " hide"
            }`}
          ></div>
          <img
            src={this.props.location.state.img}
            className={`center-img${
              this.props.location.state.img ? " show" : " hide"
            }`}
          />
          <img
            src={require("../../image/analysis_img.png")}
            className={`center-img${
              !this.props.location.state.img &&
              this.props.location.state.type === "technique"
                ? " show"
                : " hide"
            }`}
          />
          <div className="center-item2">
            <div className="id">{this.props.location.state.project_id}</div>
            <div className="status">
              <span className="status-item1">状态:</span>
              {this.props.location.state.type === "technique" ? (
                <span
                  className={`status-item2${
                    status[this.state.project_state].class
                  }`}
                >
                  {this.props.location.state.status}
                </span>
              ) : (
                <span
                  className={`status-item2${
                    status[this.state.project_state].class
                  }`}
                >
                  {status[this.state.project_state].txt}
                </span>
              )}
            </div>
          </div>
          {this.props.location.state.type === "technique" ||
          this.props.location.state.type === "inner" ? (
            <div
              onClick={this.resultPreviewTec}
              className={`center-item3${
                this.props.location.state.project_state !== "successed"
                  ? " center-fail"
                  : ""
              }`}
            >
              结果预览
            </div>
          ) : (
            <div
              onClick={this.resultPreview}
              className={`center-item3${
                status[this.state.project_state].resultClass
              }`}
            >
              {status[this.state.project_state].result}
            </div>
          )}
        </div>
        {/* 项目数据、参数、励志 */}
        <div className="tab">
          <div
            onClick={() => this.tabFn(0)}
            className={`tab-item1${!this.state.tab ? " active" : ""}`}
          >
            项目数据
          </div>
          <div
            onClick={() => this.tabFn(1)}
            className={`tab-item2${this.state.tab == 1 ? " active" : ""}`}
          >
            参数设置
          </div>
          <div
            onClick={() => this.tabFn(2)}
            className={`tab-item3${this.state.tab == 2 ? " active" : ""}`}
          >
            日志信息
          </div>
        </div>
        {/* 项目数据 */}
        <div className={`data${!this.state.tab ? " show" : " hide"}`}>
          {/* delete/download */}
          <div className="btn">
            <Popconfirm
              title="确定要删除吗？"
              cancelText="取消"
              okText="确定"
              onConfirm={this.delfileFn}
              disabled={this.state.selectedRowKeys.length ? false : true}
            >
              <div
                // onClick={this.delfileFn}
                className={`btn-item1${
                  this.state.selectedRowKeys.length ? " btn-active" : ""
                }`}
              >
                <div
                  className={`delete${
                    this.state.selectedRowKeys.length ? " delete-active" : ""
                  }`}
                ></div>
                <span>删除</span>
              </div>
            </Popconfirm>
            <div
              onClick={this.downloadfileFn}
              className={`btn-item2${
                this.state.selectedRowKeys.length ? " btn-active" : ""
              }`}
            >
              <div
                className={`download${
                  this.state.selectedRowKeys.length ? " download-active" : ""
                }`}
              ></div>
              <span>下载</span>
            </div>
            <div
              className={`btn-item3${
                location.state.type === "technique" ? " btn-upload" : " hide"
              }`}
            >
              <Upload
                {...{
                  disabled: !uploadBool,
                  showUploadList: false,
                  beforeUpload: file => {
                    if (file.size / 1024 / 1024 > 100) {
                      message.error("上传文件不能超过100M！");
                      return false;
                    } else if (forbidFile.test(file.name)) {
                      message.error("暂不支持该格式文件上传！");
                      return false;
                    }
                  },
                  customRequest: ({
                    action,
                    data,
                    file,
                    filename,
                    headers,
                    onError,
                    onProgress,
                    onSuccess,
                    withCredentials
                  }) => {
                    let formData = new FormData();
                    formData.append("dest_diectory", uploadPath);
                    formData.append("upload_file", file);
                    handleFetchPostJson(api.upload_userfile, formData)
                      .then(res => {
                        if (res.data.code === 2000) {
                          if (res.data.result.fail_upload) {
                            message.error("上传失败，请重新上传！");
                          } else {
                            message.success("上传成功！");
                            if (this.state.path) {
                              this.getFileinfo();
                            } else {
                              this.projectAnalysisFile();
                            }
                          }
                        } else {
                          message.error(res.data.message);
                        }
                      })
                      .catch(err => {
                        message.error("上传失败，请重新上传！");
                      });
                  }
                }}
              >
                <IconFont
                  icon="icon-upload"
                  style={{
                    marginRight: 10
                  }}
                />
                <span>上传</span>
              </Upload>
            </div>
            {/* <div
              className={`btn-item4${
                sessionStorage.getItem("role") === "support" &&
                location.state.userType === "inner"
                  ? ""
                  : " hide"
              }`}
            >
              <div className="folder"></div>
              <span>新建文件夹</span>
            </div> */}
          </div>
          {/* Breadcrumb面包屑 */}
          <div className="breadcrumb">
            <Breadcrumb separator=">">
              {this.state.breadcrumb.map((item, index) => (
                <Breadcrumb.Item
                  key={item}
                  onClick={() => this.breadcrumbFn(index)}
                  className={`${
                    this.state.breadcrumb.length == 1 ||
                    this.state.breadcrumb.length - 1 == index
                      ? ""
                      : "breadcrumb-hover"
                  }`}
                >
                  {item.fname}
                  {/* {index ? item.substr(item.lastIndexOf("/") + 1) : item} */}
                </Breadcrumb.Item>
              ))}
            </Breadcrumb>
          </div>
          {/* table */}
          <div className="table">
            <Table
              pagination={false}
              loading={this.state.loading}
              rowSelection={rowSelection}
              columns={columns}
              dataSource={data}
            />
          </div>
        </div>
        {/* 参数设置 */}
        <div className={`set${this.state.tab == 1 ? " show" : " hide"}`}>
          <div
            className={`set-item${
              this.props.location.state.type === "plot" ? " show" : " hide"
            }`}
          >
            {this.state.argArr.length != 0 ? (
              this.state.argArr.map((item, index) => (
                <div className="set-subtitle" key={item.en_name + index}>
                  <div className="set-subtitle-item1">{item.ch_name}:</div>
                  <div className="set-subtitle-item2">{item.value}</div>
                </div>
              ))
            ) : (
              <div>暂无数据</div>
            )}
          </div>
          <div
            className={`set-item${
              this.props.location.state.type === "analysis" ||
              this.props.location.state.type === "technique" ||
              this.props.location.state.type === "inner"
                ? " show"
                : " hide"
            }`}
          >
            {analysisData.length ? (
              <Table
                bordered
                pagination={false}
                columns={analysisColumns}
                dataSource={analysisData}
              />
            ) : (
              "暂无数据"
            )}
          </div>
        </div>
        {/* 日志信息 */}
        <div className={`log${this.state.tab == 2 ? " show" : " hide"}`}>
          <div className="log-nodata">
            <div className="log-nodata-item">
              <img src={require("../../image/nomail.png")} alt="" />
              <div>没有任何信息！</div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
