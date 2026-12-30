/*
Bootstable
 @description  Javascript library to make HMTL tables editable, using Bootstrap
 @version 1.1
 @autor Tito Hinostroza
*/
  "use strict";
  //Global variables
  var params = null;  		//Parameters
  var colsEdi =null;
  var invalid_col_index=-1;
  var newColHtml = '<div class="btn-group" style="margin:0;padding:0">'+
'<button id="bEdit" type="button" class="btn btn-xs btn-info" title="Edit" onclick="rowEdit(this);">' +
'<span class="glyphicon glyphicon-pencil"></span>'+
'</button>'+
'<button id="bElim" type="button" class="btn btn-xs btn-danger" title="Delete" onclick="rowElim(this);">' +
'<span class="glyphicon glyphicon-trash"></span>'+
'</button>'+
'<button id="bAcep" type="button" class="btn btn-xs btn-success" style="display:none;" onclick="rowAcep(this);">' + 
'<span class="glyphicon glyphicon-ok"></span>'+
'</button>'+
'<button id="bCanc" type="button" class="btn btn-xs btn-default" style="display:none;" onclick="rowCancel(this);">' + 
'<span class="glyphicon glyphicon-remove" ></span>'+
'</button>'+
    '</div>';
  var colEdicHtml = '<td name="buttons" valign="middle">'+newColHtml+'</td>'; 
    
  $.fn.SetEditable = function (options) {
	var editableCols = null;
	if (this.attr('id') === 'tblExpense')
		editableCols = "2,3,4";
	else if (this.attr('id') === 'tblInvoice')
		editableCols = "0,1,2,3,4,5,6";
	else if (this.attr('id') === 'tblCash')
		editableCols = "1,2,3";
	else if (this.attr('id') === 'tblInstantStock')
		editableCols = "1,2,3,4,5,6,7";
	else if (this.attr('id') === 'tblAllExpenses')
		editableCols = "2,3";
    var defaults = {
        columnsEd: editableCols,         //Index to editable columns. If null all td editables. Ex.: "1,2,3,4,5"
        $addButton: null,        //Jquery object of "Add" button
		onBeforeEdit: function() {}, //Called before edition
        onEdit: function() {},   //Called after edition
		onBeforeDelete: function() {}, //Called before deletion
        onDelete: function() {}, //Called after deletion
        onAdd: function() {}     //Called when added a new row
    };
    params = $.extend(defaults, options);
    
	if (this.attr('id') === 'tblLoadInvoice' || this.attr('id').slice(0,11) === 'detailTable')
	{//This has been handled in boostrap-table column events
	}
	else
	{
		this.find('thead tr').not(".searchstocknote").append('<th name="buttons">Action</th>');  //empty header
		this.find('thead tr.searchstocknote').append('<th></th>'); //in stock search note row, filled last column with the same color of background
		if (this.attr('id') === 'tblInstantStock' || this.attr('id') === 'tblAllExpenses')
			this.find('tbody tr').append(colEdicHtml);
		else
			this.find('tbody tr').not(':last').append(colEdicHtml);
	}
	var $tabedi = this;   //Read reference to the current table, to resolve "this" here.
    //Process "addButton" parameter
    if (params.$addButton != null) {
        params.$addButton.click(function() {
            rowAddNew($tabedi.attr("id"));
        });
    }
    //Process "columnsEd" parameter
    if (params.columnsEd != null) {
        //Extract felds
        colsEdi = params.columnsEd.split(',');
    }
  };
function IterarCamposEdit($cols, tarea) {
//Itera for the editable fields of a row
    var n = 0;
    $cols.each(function() {
        n++;
        if ($(this).attr('name')=='buttons') return;  //excludes button column
        if (!EsEditable(n-1)) return;   //no editable field
        tarea($(this));
    });
    
    function EsEditable(idx) {
    //Indicates if the last column is set to be editable
        if (colsEdi==null) {  //it was not defined
            return true;  //all are editable
        } 
		else {  //there are fields filter
//alert('verificando: ' + idx);
            for (var i = 0; i < colsEdi.length; i++) {
              if (idx == colsEdi[i]) return true;
            }
            return false;  //It was not found
        }
    }
}
function FijModoNormal(but) {
    $(but).parent().find('#bAcep').hide();
    $(but).parent().find('#bCanc').hide();
    $(but).parent().find('#bEdit').show();
    $(but).parent().find('#bElim').show();
    var $row = $(but).closest('tr');  //access the row
    $row.attr('id', '');  //remove mark
}
function FijModoEdit(but) {
    $(but).parent().find('#bAcep').show();
    $(but).parent().find('#bCanc').show();
    $(but).parent().find('#bEdit').hide();
    $(but).parent().find('#bElim').hide();
    var $row = $(but).closest('tr');  //access the row
    $row.attr('id', 'editing');  //indicates that it is in edition
}
function EditMode($row) {
    if ($row.attr('id')=='editing') {
        return true;
    } else {
        return false;
    }
}
function rowAcep(but) {
	var modalMessage = '<div class="modal fade" id="confirm-submit" tabindex="-1" role="dialog" aria-labelledby="confirmEditModal" aria-hidden="true">\
	<div class="modal-dialog" style="margin-top:120px;">\
		<div class="modal-content">\
			<div class="modal-header">Confirm Dialog</div>\
			<div class="modal-body text-center">Are you sure you want to edit this record?</div>\
			<div class="modal-footer">\
				<button type="button" class="btn btn-default" data-dismiss="modal">Cancel</button>\
				<button type="button" id="okButton" class="btn btn-success success" data-dismiss="modal">Submit</button>\
			</div>\
		</div>\
	</div></div>';
	$('#confirm-submit').remove();
	$(document.body).append(modalMessage);
	$("#confirm-submit").modal("show");
	$("#confirm-submit").on('click', '#okButton', function (event) {
		//Accept changes to the edition
		var $row = $(but).closest('tr');  //access the row
		var $table = $(but).closest('table');
		var $cols = $row.find('td');  //read fields
		if (!EditMode($row)) return;  //It is already in edition
		//below would handle rows properly in both parent table and children table
		if (but.dataset.recordtype === 'IsInvoiceRecord')
		{
			colsEdi = "4,5,6,7,8".split(",");
		}
		else if (but.dataset.recordtype === 'IsInvoiceDetail')
		{
			colsEdi = "5,6,7,8,10,11".split(",");
		}
    //It is in edition. The edition must be finalized
	//if (params.onBeforeEdit($row))
	//{
		IterarCamposEdit($cols, function($td) {  //iterate through the columns
			var cont = '';
			if ($table.attr('id') === 'tblInstantStock' && $td.index() === 4)
			{
				if (isNaN(parseInt($(this).text())))
				{
					
				}
			}
			if ($td.index() === 0 && $table.attr('id') === 'tblInvoice')
			{
				cont = $td.find("select option:selected").text();
				cont += '<input type="hidden" name="vendor" value='+$td.find("select option:selected").val()+' />';
			}
			else if ($td.index() === 1 && $table.attr('id') === 'tblInvoice')
			{
				cont = $td.find("select option:selected").map(function() {
					return $(this).text();
				  }).get().join(',');
				cont += '<input type="hidden" name="category" value='+$td.find("select").val()+' />';
			}
			else
				cont = $td.find('input').val(); //read input content
			$td.html(cont);  //fixes content and removes controls
		});
		if ($table.attr('id') === 'tblLoadInvoice')
			$row.InvoiceId = but.dataset.invoiceid;
		else if ($table.attr('id').slice(0,11) === 'detailTable')
			$row.InvoiceItemId = but.dataset.invoiceitemid;
		submitEvent($row, $table.attr('id'), 'update');				
		FijModoNormal(but);
		params.onEdit($row);
	//}
	//else
	//	return false;
	});
}
function submitEvent(row, tbl_id, action)
{
	var statusObj = {};
	var jsoninfo = {};
	var total = 0.0;
	if (action === 'update') {
		if (tbl_id === 'tblInvoice')
		{
			row.find('td').each (function(index) {
			if ($(this).attr('name')!='buttons')
				switch (index)
				{
					case 0:
						jsoninfo["VendorId"] = $(this).find('input[name="vendor"]').val();
						break;
					case 1:
						var strArrCategory = $(this).find('input[name="category"]').val().toString().split(',');
						var categoryIntArr = [];
						for(var i=0; i < strArrCategory.length; i++)
							categoryIntArr.push(parseInt(strArrCategory[i]));
						jsoninfo["CatIds"] = categoryIntArr;
						break;
					case 2:
						jsoninfo["InvoiceNumber"] = $(this).text().trim();
						break;
					case 3:
						jsoninfo["CheckNumber"] = $(this).text().trim();
						break;
					case 4:
						jsoninfo["InvoiceAmount"] = $(this).text().trim();
						break;
					case 5:
						jsoninfo["SalesPersonId"] = $(this).text().trim();
						break;
					case 6:
						jsoninfo["Description"] = $(this).text().trim();
						break;
				}
			});
			jsoninfo["InvoiceId"] = row.find('input[name="invoicerow"]').val();
			statusObj.Type = 'searchinvoice';
			updateInvoiceReq(jsoninfo, statusObj, processCallBack);
		}
		if (tbl_id === 'tblLoadInvoice')
		{
			row.find('td').each (function(index) {
			if ($(this).attr('name')!='buttons')
				switch (index)
				{
					case 4:
						jsoninfo["InvoiceNumber"] = $(this).text().trim();
						break;
					case 5:
						jsoninfo["CheckNumber"] = $(this).text().trim();
						break;
					case 6:
						jsoninfo["InvoiceAmount"] = $(this).text().trim();
						break;
					case 7:
						jsoninfo["SalesPersonId"] = $(this).text().trim();
						break;
					case 8:
						jsoninfo["Description"] = $(this).text().trim();
						break;
				}
			});
			jsoninfo["InvoiceId"] = row.InvoiceId;
			statusObj.Type = 'loadinvoice';
			updateInvoiceReq(jsoninfo, statusObj, processCallBack);
		}
		else if (tbl_id === 'tblExpense')
		{
			row.find('td').each (function(index) {
			if ($(this).attr('name')!='buttons')
				switch (index)
				{
					case 0:
						jsoninfo["ExpenseId"] = $(this).text().trim();
						break;
					case 2:
						jsoninfo["Amount"] = $(this).text().trim();
						break;
					case 3:
						jsoninfo["Description"] = $(this).text().trim();
						break;
					case 4:
						jsoninfo["Created"] = $(this).text().trim();
						break;				
				}
			});
			updateExpenseReq(jsoninfo, statusObj, processCallBack);
		}
		else if (tbl_id === 'tblAllExpenses')
		{
			row.find('td').each (function(index) {
			if ($(this).attr('name')!='buttons')
				switch (index)
				{
					case 0:
						jsoninfo["ExpenseId"] = $(this).text().trim();
						break;
					case 2:
						jsoninfo["Amount"] = $(this).text().trim();
						break;
					case 3:
						jsoninfo["Description"] = $(this).text().trim();
						break;
					case 4:
						jsoninfo["Created"] = $(this).text().trim();
						break;				
				}
			});
			updateAllExpensesReq(jsoninfo, statusObj, processCallBack);
		}
		else if (tbl_id === 'tblCash')
		{
			row.find('td').each (function(index) {
			if ($(this).attr('name')!='buttons')
				switch (index)
				{
					case 0:
						jsoninfo["CashId"] = $(this).text().trim();
						break;
					case 1:
						jsoninfo["Amount"] = $(this).text().trim();
						break;
					case 2:
						jsoninfo["Description"] = $(this).text().trim();
						break;
					case 3:
						jsoninfo["Created"] = $(this).text().trim();
						break;				
				}
			});
			updateCashReq(jsoninfo, statusObj, processCallBack);
		}
		else if (tbl_id.slice(0,11) === 'detailTable')
		{
			jsoninfo["Login"] = {MerchantId:merchantinfo.mid,AccessToken:merchantinfo.oauth};
			jsoninfo["CloverInventory"] = {};
			row.find('td').each (function(index) {
				if($(this).attr('name')!='buttons')
					switch (index)
					{
						case 0:
							jsoninfo["InvoiceNumber"] = $(this).text().trim();
							break;	
						case 1:
							jsoninfo["ProductCode"] = $(this).text().trim();
							break;
						case 2:
							jsoninfo["ProductName"] = $(this).text().trim();
							break;
						case 3:
							jsoninfo["Quantity"] = $(this).text().trim();
							break;
						case 4:
							jsoninfo["UnitCost"] = $(this).text().trim();
							break;
						case 5:
							jsoninfo.CloverInventory.Name = $(this).text().trim();
							break;
						case 6:
							jsoninfo.CloverInventory.Code = jsoninfo["FormattedCode"] = $(this).text().trim();
							break;
						case 7:
							jsoninfo.CloverInventory.Cost = $(this).text().trim();
							break;
						case 8:
							jsoninfo.CloverInventory.Price = $(this).text().trim();
							break;
						case 10:
							jsoninfo.CloverInventory.NewQuantity = $(this).text().trim();
							break;
						case 11:
							jsoninfo["ReleaseStatus"] = $(this).text().trim();
							break;
						case 12:
							jsoninfo["ExistInClover"] = $(this).text().trim();
							break;
					}
			});
			jsoninfo["InvoiceItemId"] = row.InvoiceItemId;
			updateInvoiceDetailByIdReq(jsoninfo,statusObj,processCallBack);
		}
		else if (tbl_id === 'tblInstantStock')
		{
			var valid=true;
			jsoninfo["Login"] = {MerchantId:merchantinfo.mid,AccessToken:merchantinfo.oauth};
			row.find('td').each (function(index) {
				if($(this).attr('name')!='buttons')
					switch (index)
					{
						case 1:
							jsoninfo["Name"] = $(this).text().trim();
							break;
						case 2:
							jsoninfo["CategoryName"] = $(this).text().trim();
							break;
						case 3:
							jsoninfo["LabelName"] = $(this).text().trim();
							break;
						case 4:
							if (isNaN(parseInt($(this).text())))
							{
								showValidationModal('Please enter a valid price');
								$(this).css({"background-color": "yellow"});
								invalid_col_index = index;
								valid = false;
								return false;
							}
							else
							{
								if (invalid_col_index>0)
									$(this).css({ 'background-color' : '',});
								jsoninfo["Price"] = $(this).text().trim();
							}
							break;
						case 5:
							if (isNaN(parseInt($(this).text())))
							{
								showValidationModal('Please enter a valid cost');
								$(this).css({"background-color": "yellow"});
								invalid_col_index = index;
								valid = false;
								return false;
							}
							else
							{
								if (invalid_col_index>0)
									$(this).css({ 'background-color' : '',});
								jsoninfo["Cost"] = $(this).text().trim();
							}
							break;
						case 6:
							if (isNaN(parseInt($(this).text())))
							{
								showValidationModal('Please enter a valid quantity');
								$(this).css({"background-color": "yellow"});
								invalid_col_index = index;
								valid = false;
								return false;
							}
							else
							{
								if (invalid_col_index>0)
									$(this).css({ 'background-color' : '',});
								jsoninfo["Quantity"] = $(this).text().trim();
							}
							break;
						case 7:
							jsoninfo["Code"] = $(this).text().trim();
							break;
							
					}
			});
			if (valid)
			{
				jsoninfo["Id"] = row.find('input[name="itemid"]').val();
				updateCloverInventoryByIdReq(jsoninfo,statusObj,processCallBack);
			}
			else
				return false;
		}
	}
	else if (action === 'delete') {
		if (tbl_id === 'tblAllExpenses' || tbl_id === 'tblExpense')
		{
			row.find('td').each (function(index) {
				if ($(this).attr('name')!='buttons') {
					switch (index)
					{
						case 0:
							jsoninfo["ExpenseId"] = $(this).text().trim();
							break;
					}
				}
			});
			deleteExpenseReq(jsoninfo, statusObj, processCallBack);
		}
		if (tbl_id === 'tblInstantStock')
		{
			jsoninfo["Login"] = {MerchantId:merchantinfo.mid,AccessToken:merchantinfo.oauth};
			jsoninfo["Id"] = row.find('input[name="itemid"]').val();
			deleteCloverInventoryByIdReq(jsoninfo,statusObj,processCallBack);
		}
	}
}
function rowCancel(but) {
//Reject changes to the edition
    var $row = $(but).closest('tr');  //access the row
    var $cols = $row.find('td');  //read fields
    if (!EditMode($row)) return;  //It is already in edition
	//below would handle rows properly in both parent table and children table
	if (but.dataset.recordtype === 'IsInvoiceRecord')
	{
		colsEdi = "4,5,6,7,8".split(",");
	}
	else if (but.dataset.recordtype === 'IsInvoiceDetail')
	{
		colsEdi = "5,6,7,8,10,11".split(",");
	}
    //It is in edition. The edition must be finalized
    IterarCamposEdit($cols, function($td) {  //iterate through the columns
        var cont = $td.find('div').html(); //read div content
        $td.html(cont);  //fixes content and removes controls
    });
    FijModoNormal(but);
}
function rowEdit(but) {  //Start editing a row
    var $row = $(but).closest('tr');  //access the row
	var $table = $(but).closest('table');
    var $cols = $row.find('td');  //read fields
    if (EditMode($row)) return;  //It is already in edition
	//below would handle rows properly in both parent table and children table
	if (but.dataset.recordtype === 'IsInvoiceRecord')
	{
		colsEdi = "4,5,6,7,8".split(",");
	}
	else if (but.dataset.recordtype === 'IsInvoiceDetail')
	{
		colsEdi = "5,6,7,8,10,11".split(",");
	}
    //Put in edit mode
    IterarCamposEdit($cols, function($td) {  //iterate through the columns
        var input = '';
		var cont = $td.html(); //read content
        var div = '<div style="display: none;">' + cont + '</div>';  //save content
		if ($td.index() === 0 && $table.attr('id') === 'tblInvoice')
		{
			var select_vendor = $("#selectvendor option");
			input = '<div><select class="form-control" name="vendorselect">';
			select_vendor.each(function() {		
			if (this.innerHTML === $td.html().toString()) {
				input += '<option selected value='+this.value+'>'+this.innerHTML+'</option>';
			}
			else if (this.value !== '')
				input += '<option value='+this.value+'>'+this.innerHTML+'</option>';
			});
			input += '</select></div>';
		}
		else if ($td.index() === 1 && $table.attr('id') === 'tblInvoice')
		{
			var select_cat = $(".categorylist").find('input:checkbox');
			input = '<div style="margin-top:-10px;"><select class="form-control selectpicker" multiple name="catselect">';
			$td.find(":hidden").remove();
			var strCatArray = $td.html().split(',');
			select_cat.each(function() {
				var intCatArray = [];
				if (strCatArray.includes($(this).closest('label').text())) {
					input += '<option selected value='+$(this).attr('id').split('chkcat')[1]+'>'+$(this).closest('label').text()+'</option>';
				}
				else
					input += '<option value='+$(this).attr('id').split('chkcat')[1]+'>'+$(this).closest('label').text()+'</option>';
			});
			input += '</select></div>';
		}
		else
			input = '<input class="form-control input-sm" value="' + cont + '">';
        $td.html(div + input);  //Fixed content
		$('.selectpicker').selectpicker('refresh');
    });
    FijModoEdit(but);
}
function rowElim(but) {  //Delete the current row
	var modalMessage = '<div class="modal fade" id="confirm-delete" tabindex="-1" role="dialog" aria-labelledby="confirmDeleteModal" aria-hidden="true">\
	<div class="modal-dialog" style="margin-top:120px;">\
		<div class="modal-content">\
			<div class="modal-header">Confirm Dialog</div>\
			<div class="modal-body text-center">Are you sure you want to delete this record?</div>\
			<div class="modal-footer">\
				<button type="button" class="btn btn-default" data-dismiss="modal">Cancel</button>\
				<button type="button" id="okButton" class="btn btn-danger" data-dismiss="modal">Delete</button>\
			</div>\
		</div>\
	</div></div>';
	$('#confirm-delete').remove();
	$(document.body).append(modalMessage);
	$("#confirm-delete").modal("show");
	$("#confirm-delete").on('click', '#okButton', function (event) {
		var $row = $(but).closest('tr');  //access the row
		var $table = $(but).closest('table');
    //if (params.onBeforeDelete($row))
	//{
		submitEvent($row, $table.attr('id'), 'delete');
		$row.remove();
		params.onDelete();
	//}
	//else
	//	return false;
	});
}
function rowAddNew(tabId) {  //Add row to the indicated table
var $tab_en_edic = $("#" + tabId);  //Table to edit
    var $filas = $tab_en_edic.find('tbody tr');
    if ($filas.length==0) {
        //There are no rows of data. You have to create them complete
        var $row = $tab_en_edic.find('thead tr');  //header
        var $cols = $row.find('th');  //read fields
        //construye html
        var htmlDat = '';
        $cols.each(function() {
            if ($(this).attr('name')=='buttons') {
                //It is column of buttons
                htmlDat = htmlDat + colEdicHtml;  //add buttons
            } else {
                htmlDat = htmlDat + '<td></td>';
            }
        });
        $tab_en_edic.find('tbody').append('<tr>'+htmlDat+'</tr>');
    } else {
        //There are other rows, we can clone the last row, to copy the buttons
        var $ultFila = $tab_en_edic.find('tr:last');
        $ultFila.clone().appendTo($ultFila.parent());  
        $ultFila = $tab_en_edic.find('tr:last');
        var $cols = $ultFila.find('td');  //read fields
        $cols.each(function() {
            if ($(this).attr('name')=='buttons') {
                //It is column of buttons
            } else {
                $(this).html('');  //clean content
            }
        });
    }
	params.onAdd();
}
function TableToCSV(tabId, separator) {  //Convert table to CSV
    var datFil = '';
    var tmp = '';
	var $tab_en_edic = $("#" + tabId);  //Table source
    $tab_en_edic.find('tbody tr').each(function() {
        //Finish the edition if it exists
        if (EditMode($(this))) {
            $(this).find('#bAcep').click();  //accept edition
        }
        var $cols = $(this).find('td');  //read fields
        datFil = '';
        $cols.each(function() {
            if ($(this).attr('name')=='buttons') {
                //It is column of buttons
            } else {
                datFil = datFil + $(this).html() + separator;
            }
        });
        if (datFil!='') {
            datFil = datFil.substr(0, datFil.length-separator.length); 
        }
        tmp = tmp + datFil + '\n';
    });
    return tmp;
}
function processCallBack(response, apiAction, statusObj) {
	switch (apiAction)
	{
		case "updateinvoice":
			if (statusObj.status === "success") {
				if (statusObj.Type === "searchinvoice")
					$('#inv_searchform').data('formValidation').resetForm();
				if (statusObj.Type === "loadinvoice")
					$('#inv_loadform').data('formValidation').resetForm();
				showSuccessModal("Update invoice");
			}
			else
				showFailureModal("Update invoice");
			var total = 0.0;
			$("#tblInvoice>tbody>tr").each(function(i, tr) {
				$(this).find('td').each (function(index) {
					if (index === 4) //invoice amount column index is 4
						total += parseFloat($(this).text().trim());
				});
			});
			$('.invtotal').text(total.toFixed(2));
			break;
		case "updateexpense":
			if (statusObj.status === "success") {
				$('#expense_searchform').data('formValidation').resetForm();
				showSuccessModal("Update expense");
			}
			else
				showFailureModal("Update expense");
			var total = 0.0;
			$("#tblExpense>tbody>tr").each(function(i, tr) {
				$(this).find('td').each (function(index) {
					if (index === 2) //expense amount column index is 2
						total += parseFloat($(this).text().trim());
				});
			});
			$('.exptotal').text(total.toFixed(2));
			break;
		case "updateallexpenses":
			if (statusObj.status === "success") {
				$('#viewallexpenses_form').data('formValidation').resetForm();
				showSuccessModal("Update all expenses");
			}
			else
				showFailureModal("Update all expenses");
			var total = 0.0;
			$("#tblAllExpenses>tbody>tr").each(function(i, tr) {
				$(this).find('td').each (function(index) {
					if (index === 2) //expense amount column index is 2
						total += parseFloat($(this).text().trim());
				});
			});
			$('.exptotal').text(total.toFixed(2));
			break;
		case "updatecash":
			if (statusObj.status === "success") {
				$('#cash_searchform').data('formValidation').resetForm();
				showSuccessModal("Update cash");
			}
			else
				showFailureModal("Update cash");
			var total = 0.0;
			$("#tblCash>tbody>tr").each(function(i, tr) {
				$(this).find('td').each (function(index) {
					if (index === 1) //cash amount column index is 1
						total += parseFloat($(this).text().trim());
				});
			});
			$('.cashtotal').text(total.toFixed(2));
			break;
		case "updateinvoicedetail":
			if (statusObj.status === "success") {
				showSuccessModal("Update invoice detail");
			}
			else
				showFailureModal("Update invoice detail");
			break;
		case "updatecloverinventorybyid":
			if (statusObj.status === "success") {
				showSuccessModal("Update Inventory");
			}
			else
				showFailureModal("Update Inventory");
			break;
		case "deleteclover":
			if (statusObj.status === "success") {
				showSuccessModal("Delete Item");
				$('#successButton').on('click', function() {					
					submitEvent('search', 'stock');
					$('.searchstock').prop("disabled", false);
				});
			}
			else
				showFailureModal("Delete Item");
			break;
		case "deleteexpense":
			if (statusObj.status === "success") {
				showSuccessModal("Delete Expense");
			}
			else {
				showFailureModal("Delete Expense");
			}
			var total = 0.0;
			$("#tblAllExpenses>tbody>tr").each(function(i, tr) {
				$(this).find('td').each (function(index) {
					if (index === 2) //expense amount column index is 2
						total += parseFloat($(this).text().trim());
				});
			});
			$('.exptotal').text(total.toFixed(2));
			break;
	}
}

function showSuccessModal(message)
{
	var modalMessage = '<div class="modal" id="MessageDialog" data-backdrop="static" data-keyboard="false" role="dialog">\
		<div class="modal-dialog">\
			<div class="modal-content" style="margin-top:120px;">\
				<div class="modal-body">\
					<p class="h4 text-center">\
						<span class="responsemessage"></span>\
					</p>\
				</div>\
				<div class="modal-footer" style="text-align: center;">\
					<button type="button" class="btn btn-success" id="okButton" data-dismiss="modal">Done</button>\
				</div>\
			</div>\
		</div>\
		</div>';
	$('#MessageDialog').remove();
	$(document.body).append(modalMessage);
	$('span.responsemessage').addClass("alert alert-success");
	$('span.responsemessage').html(message+' successfully');
	$("#MessageDialog").modal("show");
}

function showFailureModal(message)
{
	var modalMessage = '<div class="modal" id="MessageDialog" data-backdrop="static" data-keyboard="false" role="dialog">\
	<div class="modal-dialog">\
		<div class="modal-content" style="margin-top:120px;">\
			<div class="modal-body">\
				<p class="h4 text-center">\
					<span class="responsemessage"></span>\
				</p>\
			</div>\
			<div class="modal-footer" style="text-align: center;">\
				<button type="button" class="btn btn-success" id="okButton" data-dismiss="modal">Close</button>\
			</div>\
		</div>\
	</div>\
	</div>';
	$('#MessageDialog').remove();
	$(document.body).append(modalMessage);
	$('span.responsemessage').addClass("alert alert-danger");
	$('span.responsemessage').html(message+' failed');
	$("#MessageDialog").modal("show");
}

function showValidationModal(message)
{
	var modalMessage = '<div class="modal" id="ValidationDialog" data-backdrop="static" data-keyboard="false" role="dialog">\
	<div class="modal-dialog">\
		<div class="modal-content" style="margin-top:120px;">\
			<div class="modal-header">Validation Error</div>\
			<div class="modal-body">\
				<p class="h4 text-center">\
					<span class="responsemessage"></span>\
				</p>\
			</div>\
			<div class="modal-footer" style="text-align: center;">\
				<button type="button" class="btn btn-warning" id="okButton" data-dismiss="modal">Close</button>\
			</div>\
		</div>\
	</div>\
	</div>';
	$('#ValidationDialog').remove();
	$(document.body).append(modalMessage);
	$('span.responsemessage').addClass("alert alert-warning");
	$('span.responsemessage').html(message);
	$("#ValidationDialog").modal("show");
}