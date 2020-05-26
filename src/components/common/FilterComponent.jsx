import React, { useState, useEffect } from "react";
import {
  Select,
  Input,
  DatePicker,
  Checkbox,
  Dropdown,
  Menu,
  Icon,
  ConfigProvider
} from "antd";
import locale from "antd/lib/locale-provider/zh_CN";
import "moment/locale/zh-cn";
import { IconFont } from "../../components/common/IconFontComponent";
const { Option } = Select;
const { Search } = Input;
const { RangePicker } = DatePicker;
const CheckboxGroup = Checkbox.Group;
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

const columnsFilter = obj => {
  return (
    <Menu>
      <div className="checkbox-container-table-title">
        <div className="checkbox-all-content">
          <Checkbox
            indeterminate={obj.indeterminate}
            onChange={obj.onCheckAllChange}
            checked={obj.checkAll}
            disabled={obj.plainOptions.length ? false : true}
          >
            全选
          </Checkbox>
        </div>
        <div className="checkbox-all-details checkbox-all-width">
          <CheckboxGroup
            options={obj.plainOptions}
            value={obj.checkedList}
            onChange={obj.onChange}
          />
        </div>
      </div>
    </Menu>
  );
};

const downloadFilter = fn => {
  return (
    <Menu>
      <Menu.Item key="0">
        <a onClick={fn}>导出全部数据</a>
      </Menu.Item>
    </Menu>
  );
};
const FilterComponent = props => {
  let valueObj = props.defaultBool
    ? { defaultValue: props.select }
    : { value: props.select };
  return (
    <div style={style.container}>
      <span style={style.dateTitle}>时间范围</span>
      <ConfigProvider locale={locale}>
        <RangePicker
          style={{ ...style.date, ...style.marLeft }}
          onChange={props.rangeChange}
          // value={
          //   range[0] && range[0].length
          //     ? [moment(range[0], dateFormat), moment(range[1], dateFormat)]
          //     : null
          // }
        />
      </ConfigProvider>
      <Select
        showSearch
        {...valueObj}
        defaultValue={"iproject_id"}
        style={{ width: 200 }}
        placeholder="请选择"
        optionFilterProp="children"
        onChange={props.selectChange}
        style={{ ...style.select, ...style.marLeft }}
      >
        {props.selectArr.map((item, index) => (
          <Option value={item.id} key={item.id}>
            {item.name}
          </Option>
        ))}
      </Select>
      <Search
        placeholder="请输入搜索内容"
        enterButton="搜索"
        value={props.search}
        onChange={props.searchChange}
        onSearch={props.inputSearch}
        prefix={<Icon type="search" style={{ color: "#ccc", fontSize: 18 }} />}
        style={{ ...style.search, ...style.marLeft }}
        // className={`${
        //   props.search && props.select && props.range[0] ? "" : "search-btn"
        // }`}
      />
      {props.columnsCheckbox ? (
        <Dropdown
          overlay={() =>
            columnsFilter({
              indeterminate: props.indeterminate,
              onCheckAllChange: props.onCheckAllChange,
              checkAll: props.checkAll,
              plainOptions: props.plainOptions,
              checkedList: props.checkedList,
              onChange: props.everyChange
            })
          }
          placement="bottomCenter"
        >
          <div style={{ ...style.btn, ...style.marLeft }}>
            <IconFont
              icon="icon-select"
              style={{ marginRight: "3px", fontSize: "10px" }}
            />
            <Icon type="down" />
          </div>
        </Dropdown>
      ) : (
        ""
      )}

      <Dropdown
        overlay={() => downloadFilter(props.exportAll)}
        placement="bottomCenter"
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
