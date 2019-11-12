/*
 * @Author: wangyao
 * @Date: 2019-09-03 21:53:56
 * @Last Modified by: wangyao
 * @Last Modified time: 2019-11-12 11:55:54
 */

import React, { Component } from "react";
import { Breadcrumb, Table, message } from "antd";
import PreviewInfo from "../../../common/PreviewInfo";
import { history } from "../../../../App";
import api from "../../../../fetch/fetch";
import {
  handleFetchGet,
  handleFetchPostJson
} from "../../../../request/request";
import { fileType, interacteRouter } from "../../../../utils/utils";
import "../../../../style/projectDetail";

// 状态
const status = {
  successed: "完成",
  failed: <span className="fail-color">失败</span>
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
  }
];
export default class ProjectDetail extends Component {
  state = {
    tab: 0, //tab切换'
    loading: false, //加载
    data: [], //表格数据
    argArr: [], //参数
    type: false, //调用接口类型
    fileType: "", //文件类型
    path: "", //文件路径
    preview: false, //预览
    previewPath: "", //预览路径
    breadcrumb: [
      {
        fname: "Home",
        path: ""
      }
    ],
    selectedRowKeys: [] // 选中keys
  };

  componentDidMount() {
    this.projectFile();
    this.showplotparaFn();
  }

  //返回绘图项目
  goBack = () => {
    history.goBack();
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
    // if (!data.length) return;
    let dataArr = [];
    data.forEach((val, index) => {
      dataArr.push({
        key: this.deleteSprit(val.path),
        // key: val.path,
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
                // fileType[val.type] ? fileType[val.type] : " unknown-icon"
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
        ftime: val.ftime,
        user: val.user
      });
    });
    this.setState({
      data: dataArr,
      loading: false,
      selectedRowKeys: []
    });
  };
  // 获取项目文件
  projectFile = () => {
    this.setState({
      loading: true
    });
    let id = this.props.location.state.record.plot_project_id;
    handleFetchGet(api.project_file + "?project_id=" + id)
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
            this.projectFile();
          }
        } else {
          message.error("项目删除失败！");
        }
      })
      .catch(err => {});
  };

  // 下载
  downloadfileFn = () => {
    if (!this.state.selectedRowKeys.length) return;
    let params = {
      file_list: this.state.selectedRowKeys
    };
    handleFetchPostJson(api.downloadfile, params)
      .then(res => {
        if (res.data.code === 2000) {
          location.href = res.data.file_path;
        } else {
          message.error("文件下载失败！");
        }
      })
      .catch(err => {});
  };
  // 参数
  showplotparaFn = () => {
    let params = {
      project_id: this.props.location.state.record.plot_project_id,
      plot_type: this.props.location.state.record.plot_type.plot_en_name
    };
    handleFetchPostJson(api.showplotpara, params)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            argArr: res.data.dict_list
          });
        } else {
          this.setState({
            argArr: []
          });
        }
      })
      .catch(err => {});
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
    )
      return;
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
          this.projectFile();
        }
      }
    );
  };

  // 单元格事件
  rowCell = (val, index) => {
    // console.log(index);
    if (val.type !== "directory") {
      this.setState({
        preview: true,
        previewPath: val.path
      });
      return;
    }
    let data = [...this.state.breadcrumb];
    // data.push(val.path);
    data.push({
      fname: val.fname,
      path: val.path
    });
    this.setState(
      {
        path: val.path,
        breadcrumb: data,
        fileType: val.type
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
    let routeName = this.props.location.state.record.plot_type.plot_en_name;
    if (interacteRouter.indexOf(routeName) !== -1) {
      this.previewjsFn();
    } else {
      this.preveiwFn();
    }
  };

  //文件预览(调用脚本的)
  preveiwFn = () => {
    handleFetchPostJson(api.previewplot, {
      plot_type: this.props.location.state.record.plot_type.plot_en_name,
      project_id: this.props.location.state.record.plot_project_id
    })
      .then(res => {
        if (res.data.code === 2000) {
          history.push({
            pathname:
              "/chart/" +
              this.props.location.state.record.plot_type.plot_en_name,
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
    handleFetchPostJson(api.preview_js, {
      plot_type: this.props.location.state.record.plot_type.plot_en_name,
      project_id: this.props.location.state.record.plot_project_id
    })
      .then(res => {
        if (res.data.code === 2000) {
          history.push({
            pathname:
              "/chart/" +
              this.props.location.state.record.plot_type.plot_en_name,
            state: {
              path: res.data.result_list[0].return_data_path,
              params: res.data.result_list[1].para_list
            }
          });
        } else {
          message.warning(res.data.message);
        }
      })
      .catch(err => {});
  };

  render() {
    // 监听checkbox变化
    const rowSelection = {
      onChange: (selectedRowKeys, selectedRows) => {
        // console.log(selectedRowKeys);
        // console.log(selectedRows);
        this.setState({
          selectedRowKeys: selectedRowKeys
        });
      },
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
          <span className="title-item1">项目中心</span>
          <span className="title-item2">/</span>
          <span onClick={this.goBack} className="title-item3">
            绘图项目
          </span>
          <span className="title-item4">/</span>
          <span className="title-item5">项目详情</span>
        </div>
        {/* 项目详情img和id */}
        <div className="center">
          <div
            className={`center-item1 ${this.props.location.state.record.plot_type.plot_en_name}`}
          ></div>
          <div className="center-item2">
            <div className="id">
              {this.props.location.state.record.plot_project_id}
            </div>
            <div className="status">
              <span className="status-item1">状态:</span>
              <span className="status-item2">
                {status[this.props.location.state.record.plot_project_state]}
              </span>
            </div>
          </div>
          <div onClick={this.resultPreview} className="center-item3">
            结果预览
          </div>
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
            <div
              onClick={this.delfileFn}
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
              dataSource={this.state.data}
              // onRow={(record, index) => {
              //   return {
              //     onClick: () => this.rowFn(event, record, index)
              //   };
              // }}
            />
          </div>
        </div>
        {/* 参数设置 */}
        <div className={`set${this.state.tab == 1 ? " show" : " hide"}`}>
          <div className="set-item">
            {/* <div className="set-title">图表设置</div> */}
            {this.state.argArr.length != 0 ? (
              this.state.argArr.map(item => (
                <div className="set-subtitle" key={item.en_name}>
                  <div className="set-subtitle-item1">{item.ch_name}:</div>
                  <div className="set-subtitle-item2">{item.value}</div>
                </div>
              ))
            ) : (
              <div>暂无数据</div>
            )}
            {/* <div className="set-subtitle">
              <div className="set-subtitle-item1">图表样式:</div>
              <div className="set-subtitle-item2">显示数值</div>
            </div>
            <div className="set-subtitle">
              <div className="set-subtitle-item1">归一化:</div>
              <div className="set-subtitle-item2">按归一化行</div>
            </div>
            <div className="set-subtitle">
              <div className="set-subtitle-item1">聚类方式:</div>
              <div className="set-subtitle-item2">按行列聚类</div>
            </div>
            <div className="set-subtitle">
              <div className="set-subtitle-item1">图注位置:</div>
              <div className="set-subtitle-item2">右</div>
            </div> */}
          </div>
        </div>
        {/* 日志信息 */}
        <div className={`log${this.state.tab == 2 ? " show" : " hide"}`}>
          <div className="log-nodata">
            <div className="log-nodata-item">
              <img src={require("../../../../image/nomail.png")} alt="" />
              <div>没有任何信息！</div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
