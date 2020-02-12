import React, { useState } from "react";
import {
  Select,
  Input,
  DatePicker,
  Checkbox,
  Dropdown,
  Menu,
  Icon
} from "antd";
import { IconFont } from "../../components/common/IconFontComponent";
const { Option } = Select;
const { Search } = Input;
const { RangePicker } = DatePicker;
const style = {
  container: {
    display: "flex",
    alignItems: "center"
  },
  dateTitle: {
    fontSize: 12,
    color: "rgba(0,0,0,0.40)",
    fontFamily: "PingFang SC"
  },
  date: {
    width: 220,
    height: 32,
    minWidth: 220
  },
  select: {
    width: 180,
    height: 32,
    minWidth: 180
  },
  search: {
    width: 228,
    minWidth: 228,
    height: 32
  },
  btn: {
    width: 45,
    height: 32,
    background: "#f0f0f0",
    borderTadius: 2,
    lineHeight: "32px",
    textAlign: "center",
    cursor: "pointer"
  },
  marLeft: {
    marginLeft: 20
  }
};
const columnsFilter = props => {
  return (
    <Menu>
      <div className="checkbox-container-table-title">
        <div className="checkbox-all-content">
          {this.state.plainOptions.length !== 0 ? (
            <Checkbox
              indeterminate={this.state.indeterminate}
              onChange={this.onCheckAllChange}
              checked={this.state.checkAll}
            >
              全选
            </Checkbox>
          ) : null}
        </div>
        <div className="checkbox-all-details">
          <CheckboxGroup
            options={this.state.plainOptions}
            value={this.state.checkedList}
            onChange={this.onChange}
          />
        </div>
      </div>
    </Menu>
  );
};

const downloadFilter = props => {
  return (
    <Menu>
      {this.state.downloadOptions.map(item => {
        return (
          <Menu.Item key={item.down_format}>
            <a onClick={() => this.downloadButton(item.down_url)}>
              下载 {item.down_format} 文件
            </a>
          </Menu.Item>
        );
      })}
    </Menu>
  );
};
const FilterComponent = props => {
  const selectChange = value => {
    console.log(`selected ${value}`);
  };

  const selectBlur = () => {
    console.log("blur");
  };

  const selectFocus = () => {
    console.log("focus");
  };

  const selectSearch = val => {
    console.log("search:", val);
  };
  const inputSearch = val => {
    console.log(val);
  };

  return (
    <div style={style.container}>
      <span style={style.dateTitle}>时间范围</span>
      <RangePicker style={{ ...style.date, ...style.marLeft }} />
      <Select
        showSearch
        style={{ width: 200 }}
        placeholder="请选择"
        optionFilterProp="children"
        onChange={selectChange}
        onFocus={selectFocus}
        onBlur={selectBlur}
        onSearch={selectSearch}
        filterOption={(input, option) =>
          option.props.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
        }
        style={{ ...style.select, ...style.marLeft }}
      >
        <Option value="jack">Jack</Option>
        <Option value="lucy">Lucy</Option>
        <Option value="tom">Tom</Option>
      </Select>
      <Search
        placeholder="请输入搜索内容"
        enterButton="搜索"
        onSearch={inputSearch}
        prefix={<Icon type="search" style={{ color: "#ccc", fontSize: 18 }} />}
        style={{ ...style.search, ...style.marLeft }}
      />
      <Dropdown
        // overlay={firstMenu}
        placement="bottomCenter"
        // onVisibleChange={this.handleVisibleChange1}
      >
        <div style={{ ...style.btn, ...style.marLeft }}>
          <IconFont
            icon="icon-select"
            style={{ marginRight: "3px", fontSize: "10px" }}
          />
          <Icon type="down" />
        </div>
      </Dropdown>
      <Dropdown
        // overlay={secondMenu}
        placement="bottomCenter"
        // onVisibleChange={this.handleVisibleChange2}
      >
        <div style={{ ...style.btn, ...style.marLeft }}>
          <IconFont icon="icon-download" style={{ fontSize: "10px" }} />
          <Icon type="down" />
        </div>
      </Dropdown>
    </div>
  );
};

export default FilterComponent;
