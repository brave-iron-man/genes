import React, { Component } from "react";
import { message, Select } from "antd";
import { IconFontSymbol, IconFont } from "../IconFontComponent";
import store from "../../../redux/config/Store";
import api from "../../../fetch/fetch";
import { handleFetchGet, handleFetchPatch } from "../../../request/request";

const { Option } = Select;

class ProjectSelectComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_arr: [],
      number: 0
    };
    this.timeOut = null;
  }

  componentDidMount() {
    this.timeOut = setTimeout(() => {
      this.getHistoryList();
    }, 150);
  }

  componentWillUnmount() {
    clearTimeout(this.timeOut);
  }

  getHistoryList = () => {
    let allChart = store.getState().menuData.data,
      pathname = location.pathname.split("/")[2],
      app_name = "";
    allChart.forEach(item => {
      if (item.plot_en_name == pathname) {
        app_name = item.plot_name;
      }
    });
    handleFetchGet(
      `${api.plotproject}?page=1&page_size=10&app_name=${app_name}`
    ).then(res => {
      if (res.status == 200) {
        let project_arr = [
          { plot_project_id: "", plot_project_state: "successed" }
        ];
        res.data.results.forEach(item => {
          let obj = {};
          obj.plot_project_id = item.plot_project_id;
          obj.plot_project_state = item.plot_project_state;
          project_arr.push(obj);
        });
        this.setState({
          project_arr: project_arr
        });
      }
    });
  };

  refreshClick = () => {
    this.getHistoryList();
    this.setState(
      {
        number: 5
      },
      () => {
        let number = this.state.number;
        this.setInterval = setInterval(() => {
          number--;
          this.setState({
            number: number
          });
          if (number == 0) {
            clearInterval(this.setInterval);
            if (this.props.project_id != "") {
              this.props.projectCallBack(this.props.project_id, "change");
            }
          }
        }, 1000);
      }
    );
  };

  selectChange = value => {
    this.props.projectCallBack(value, "change");
  };

  deleteClick = value => {
    handleFetchPatch(api.delplotproject, { del_project_id_list: [value] }).then(
      res => {
        if (res.data.code === 2000) {
          this.props.projectCallBack(
            value === this.props.project_id ? true : false,
            "delete"
          );
          message.success(res.data.message);
          this.getHistoryList();
        }
      }
    );
  };

  render() {
    const { project_arr, number } = this.state;
    return (
      <div className="project-select-container">
        <div className="left-select">
          <span className="label">项目编号：</span>
          <Select
            value={this.props.project_id}
            onChange={this.selectChange}
            className="select-container"
          >
            {project_arr.map(item => {
              return (
                <Option
                  value={item.plot_project_id}
                  key={item.plot_project_id}
                  disabled={
                    item.plot_project_state !== "successed" ? true : false
                  }
                >
                  <div className="list-select-container">
                    <div>
                      <span className="icon-container">
                        <IconFontSymbol
                          icon={
                            item.plot_project_state == "successed"
                              ? "icon-success2"
                              : item.plot_project_state == "failed"
                              ? "icon-fail1"
                              : "icon-wait"
                          }
                        />
                      </span>
                      {item.plot_project_id == ""
                        ? this.props.isSubmitTxt
                          ? "示例分析"
                          : "示例图片"
                        : item.plot_project_id}
                    </div>
                    {item.plot_project_id !== "" ? (
                      <span
                        className="delete-icon"
                        onClick={e => {
                          e.stopPropagation();
                          this.deleteClick(item.plot_project_id);
                        }}
                      >
                        <IconFont icon="icon-delete" />
                      </span>
                    ) : null}
                  </div>
                </Option>
              );
            })}
          </Select>
        </div>
        <div className="right-button-container">
          {number != 0 ? (
            <div className="button">
              稍等
              <span>{number}</span>秒
            </div>
          ) : (
            <div
              className="button"
              style={{ cursor: "pointer" }}
              onClick={this.refreshClick}
            >
              <IconFont icon="icon-reselect" />
              刷新
            </div>
          )}
        </div>
      </div>
    );
  }
}

export default ProjectSelectComponent;
