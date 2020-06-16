import React, { Component } from "react";
import { Input, message, Icon } from "antd";
import { history } from "../../App";
import { connect } from "react-redux";
import api from "../../fetch/fetch";
import { handleFetchGet } from "../../request/request";
import "../../style/chartOverview";
class ChartOverview extends Component {
  state = {
    data: [],
    show: false
  };
  timer = null;

  componentDidMount() {
    this.setState({
      data: this.props.data,
      show: this.props.data && this.props.data.length ? false : true
    });
  }
  // 去图表
  goChart = val => {
    history.push({
      pathname: "/chart/" + val.plot_en_name
    });
  };

  // 搜索
  plotChangeFn = e => {
    if (!this.props.data || !this.props.data.length) return;
    let value = e.target.value;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (value) {
        this.toolSearch(value);
      } else {
        this.setState({
          show: false,
          data: this.props.data
        });
      }
    }, 1000);
  };

  // 回到工具列表
  plotList = () => {
    if (!this.props.data || !this.props.data.length) {
      message.error("工具列表暂无数据！");
      return;
    }
    this.setState({
      show: false,
      data: this.props.data
    });
  };

  // 搜索接口
  toolSearch = content => {
    handleFetchGet(`${api.tool_search}?content=${content}`)
      .then(({ data }) => {
        this.setState({
          data,
          show: data.length ? false : true
        });
      })
      .catch(err => {});
  };

  render() {
    const { data, show } = this.state;
    return (
      <div className="chart-overview">
        {/* title */}
        <div className="title title-margin">
          <span className="title-left">图表总览</span>
          <div className="title-right">
            <Input
              placeholder="搜索你想要的图表"
              onChange={this.plotChangeFn}
              className="title-right-input"
              allowClear={true}
            />
            <Icon type="search" className="title-right-icon" />
          </div>
        </div>
        {/* 图表列表 */}
        <ul className="list clear">
          {!!data.length &&
            data.map(val => (
              <li
                className="fl"
                key={val.plot_en_name}
                onClick={() => this.goChart(val)}
              >
                <div className="flex">
                  <div className="left">
                    <div className={`left-item ${val.plot_en_name}`}></div>
                  </div>
                  <div className="right">
                    <div className="right-item1">{val.plot_name}</div>
                    <div className="right-item2">{val.plot_instro}</div>
                  </div>
                </div>
              </li>
            ))}
        </ul>
        <div className={`chart-overview-nodata${show ? "" : " hide"}`}>
          <div className="co-nodata-inner">
            <img
              src={require("../../image/plot_nodata.png")}
              alt="plot_nodata.png"
              className="cod-inner-img"
            />
            <div className="cod-innner-txt" onClick={this.plotList}>
              回到工具列表
            </div>
          </div>
        </div>
      </div>
    );
  }
}

const mapStateToProps = state => {
  return {
    data: state.menuData.data || []
  };
};

export default connect(mapStateToProps)(ChartOverview);
